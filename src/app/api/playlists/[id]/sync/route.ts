import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb, updateDb } from "@/lib/db/local-store";
import { fetchYouTubePlaylistTracks } from "@/lib/platforms/youtube";
import type { TrackOrderMode } from "@/types/domain";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const db = readDb();
  const existing = db.playlists.find((p) => p.id === id);

  if (!existing) {
    return NextResponse.json({ error: "Playlist not found" }, { status: 404 });
  }
  if (!existing.isPublic && existing.userId !== user?.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    action?: "sync" | "set_order";
    trackOrder?: TrackOrderMode;
  };

  if (body.action === "set_order" && body.trackOrder) {
    if (!user || (existing.userId !== user.id && user.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const order: TrackOrderMode =
      body.trackOrder === "top_to_bottom" ? "top_to_bottom" : "bottom_to_top";
    const updated = updateDb((store) => {
      const pl = store.playlists.find((p) => p.id === id);
      if (!pl) return null;
      pl.trackOrder = order;
      pl.updatedAt = new Date().toISOString();
      return pl;
    });
    return NextResponse.json({ playlist: updated });
  }

  const syncResult = await fetchYouTubePlaylistTracks(existing.externalId);
  if (syncResult.tracks.length === 0 && syncResult.error) {
    return NextResponse.json(
      { error: syncResult.error, tracks: existing.tracks || [] },
      { status: 502 }
    );
  }

  const now = new Date().toISOString();
  const updated = updateDb((store) => {
    const pl = store.playlists.find((p) => p.id === id);
    if (!pl) return null;
    pl.tracks = syncResult.tracks;
    if (!pl.trackOrder) pl.trackOrder = "bottom_to_top";
    pl.lastSyncedAt = now;
    pl.updatedAt = now;
    return pl;
  });

  return NextResponse.json({
    playlist: updated,
    tracks: updated?.tracks || [],
    source: syncResult.source,
  });
}
