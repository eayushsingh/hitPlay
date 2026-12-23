import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { trackEvent } from "@/lib/analytics/tracker";
import { readDb, updateDb } from "@/lib/db/local-store";
import { parseYouTubePlaylistUrl } from "@/lib/platforms/youtube";
import { playlistUpdateSchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = playlistUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update" },
        { status: 400 }
      );
    }

    const result = updateDb((db) => {
      const idx = db.playlists.findIndex((p) => p.id === id);
      if (idx === -1) return { status: 404 as const, error: "Playlist not found" };
      if (db.playlists[idx].userId !== user.id && user.role !== "admin") {
        return { status: 403 as const, error: "Forbidden" };
      }

      const existing = db.playlists[idx];
      let externalId = existing.externalId;
      let externalUrl = existing.externalUrl;

      if (parsed.data.externalUrl) {
        const yt = parseYouTubePlaylistUrl(parsed.data.externalUrl);
        if (!yt.valid) {
          return { status: 400 as const, error: yt.error || "Invalid URL" };
        }
        externalId = yt.playlistId;
        externalUrl = yt.normalizedUrl;
      }

      db.playlists[idx] = {
        ...existing,
        title: parsed.data.title ?? existing.title,
        description: parsed.data.description ?? existing.description,
        categorySlug: parsed.data.categorySlug ?? existing.categorySlug,
        coverGradient: parsed.data.coverGradient ?? existing.coverGradient,
        coverUrl: parsed.data.coverUrl !== undefined ? parsed.data.coverUrl || undefined : existing.coverUrl,
        tags: parsed.data.tags ?? existing.tags,
        isPublic: parsed.data.isPublic ?? existing.isPublic,
        externalId,
        externalUrl,
        updatedAt: new Date().toISOString(),
      };

      return { status: 200 as const, playlist: db.playlists[idx] };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ playlist: result.playlist });
  } catch {
    return NextResponse.json({ error: "Failed to update playlist" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const target = db.playlists.find((p) => p.id === id);
  if (!target) {
    return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
  }
  if (target.userId !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  updateDb((store) => {
    store.playlists = store.playlists.filter((p) => p.id !== id);
    store.favorites = store.favorites.filter((f) => f.playlistId !== id);
    store.collections.forEach((c) => {
      c.playlistIds = c.playlistIds.filter((pid) => pid !== id);
    });
  });

  return NextResponse.json({ ok: true });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  try {
    const body = (await req.json().catch(() => ({}))) as { action?: string };
    const action = body.action === "share" ? "share" : "open";

    const updated = updateDb((db) => {
      const item = db.playlists.find((p) => p.id === id);
      if (!item) return null;
      if (!item.isPublic && item.userId !== user?.id) return null;

      if (action === "share") {
        item.shareCount += 1;
      } else {
        item.openCount += 1;
        item.lastOpenedAt = new Date().toISOString();
      }
      return item;
    });

    if (!updated) {
      return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
    }

    trackEvent(action === "share" ? "playlist_shared" : "playlist_opened", user?.id, {
      playlistId: id,
    });

    return NextResponse.json({ playlist: updated });
  } catch {
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
