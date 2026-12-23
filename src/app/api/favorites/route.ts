import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { updateDb } from "@/lib/db/local-store";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { playlistId } = (await req.json()) as { playlistId?: string };
    if (!playlistId) {
      return NextResponse.json({ error: "playlistId is required" }, { status: 400 });
    }

    const result = updateDb((db) => {
      const playlist = db.playlists.find((p) => p.id === playlistId);
      if (!playlist) return { error: "Playlist not found" };
      if (!playlist.isPublic && playlist.userId !== user.id) {
        return { error: "Forbidden" };
      }

      const idx = db.favorites.findIndex(
        (f) => f.userId === user.id && f.playlistId === playlistId
      );
      if (idx >= 0) {
        db.favorites.splice(idx, 1);
        return { isFavorite: false };
      } else {
        db.favorites.push({
          userId: user.id,
          playlistId,
          createdAt: new Date().toISOString(),
        });
        return { isFavorite: true };
      }
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Failed to toggle favorite" }, { status: 500 });
  }
}
