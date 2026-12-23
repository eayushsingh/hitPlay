import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { trackEvent } from "@/lib/analytics/tracker";
import { createPlaylistForUser, getUserPlaylists } from "@/lib/db/repository";
import {
  fetchYouTubePlaylistTracks,
  youtubeProvider,
} from "@/lib/platforms/youtube";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { playlistInputSchema } from "@/lib/validation/schemas";
import type { PlaylistSortOption } from "@/types/domain";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || undefined;
  const category = searchParams.get("category") || undefined;
  const sort = (searchParams.get("sort") as PlaylistSortOption) || "newest";

  const data = getUserPlaylists(user.id, { search, category, sort });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`playlist_create:${user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before adding more playlists." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = playlistInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid playlist input" },
        { status: 400 }
      );
    }

    // Optional YouTube Data API v3 enrichment + automatic track sync
    let coverUrl = parsed.data.coverUrl;
    const parsedUrl = youtubeProvider.parseUrl(parsed.data.externalUrl);
    if (!coverUrl && youtubeProvider.isConfigured && youtubeProvider.fetchMetadata && parsedUrl.valid) {
      const meta = await youtubeProvider.fetchMetadata(parsedUrl.playlistId);
      if (meta?.thumbnailUrl) coverUrl = meta.thumbnailUrl;
    }

    const syncResult = parsedUrl.valid
      ? await fetchYouTubePlaylistTracks(parsedUrl.playlistId)
      : { tracks: [] };

    const result = createPlaylistForUser(user, {
      ...parsed.data,
      coverUrl,
      tracks: syncResult.tracks,
    });

    if (result.error || !result.playlist) {
      return NextResponse.json(
        { error: result.error || "Could not create playlist" },
        { status: 400 }
      );
    }

    trackEvent("playlist_added", user.id, {
      playlistId: result.playlist.id,
      category: result.playlist.categorySlug,
    });

    return NextResponse.json({ playlist: result.playlist }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save playlist" }, { status: 500 });
  }
}
