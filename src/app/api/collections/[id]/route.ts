import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb, updateDb } from "@/lib/db/local-store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const db = readDb();
  const col = db.collections.find((c) => c.id === id || c.slug === id);

  if (!col) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  const canView =
    col.isPublic ||
    (user && (col.userId === user.id || col.collaboratorIds.includes(user.id)));

  if (!canView) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const playlists = col.playlistIds
    .map((pid) => db.playlists.find((p) => p.id === pid))
    .filter(Boolean);

  return NextResponse.json({ collection: col, playlists });
}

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
    const body = (await req.json()) as {
      name?: string;
      description?: string;
      isPublic?: boolean;
      isCarMode?: boolean;
      isCollaborative?: boolean;
      coverGradient?: string;
      addPlaylistId?: string;
      removePlaylistId?: string;
      playlistIds?: string[];
      inviteUsername?: string;
    };

    const result = updateDb((db) => {
      const col = db.collections.find((c) => c.id === id);
      if (!col) return { status: 404 as const, error: "Collection not found" };

      const isOwner = col.userId === user.id || user.role === "admin";
      const isCollaborator = col.isCollaborative && col.collaboratorIds.includes(user.id);

      if (!isOwner && !isCollaborator) {
        return { status: 403 as const, error: "Forbidden" };
      }

      if (isOwner) {
        if (body.name !== undefined) col.name = body.name.trim();
        if (body.description !== undefined) col.description = body.description.trim();
        if (body.isPublic !== undefined) col.isPublic = body.isPublic;
        if (body.isCarMode !== undefined) col.isCarMode = body.isCarMode;
        if (body.isCollaborative !== undefined) col.isCollaborative = body.isCollaborative;
        if (body.coverGradient !== undefined) col.coverGradient = body.coverGradient;
        if (body.inviteUsername) {
          const invitee = db.users.find(
            (u) => u.username === body.inviteUsername!.trim().toLowerCase()
          );
          if (!invitee) {
            return { status: 404 as const, error: "Invited username not found" };
          }
          if (!col.collaboratorIds.includes(invitee.id) && invitee.id !== col.userId) {
            col.collaboratorIds.push(invitee.id);
          }
        }
      }

      if (body.addPlaylistId && !col.playlistIds.includes(body.addPlaylistId)) {
        col.playlistIds.unshift(body.addPlaylistId);
      }
      if (body.removePlaylistId) {
        col.playlistIds = col.playlistIds.filter((pid) => pid !== body.removePlaylistId);
      }
      if (Array.isArray(body.playlistIds)) {
        col.playlistIds = body.playlistIds;
      }

      col.updatedAt = new Date().toISOString();
      return { status: 200 as const, collection: col };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ collection: result.collection });
  } catch {
    return NextResponse.json({ error: "Failed to update collection" }, { status: 500 });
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
  const result = updateDb((db) => {
    const col = db.collections.find((c) => c.id === id);
    if (!col) return { status: 404 as const, error: "Not found" };
    if (col.userId !== user.id && user.role !== "admin") {
      return { status: 403 as const, error: "Forbidden" };
    }
    db.collections = db.collections.filter((c) => c.id !== id);
    return { status: 200 as const };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true });
}
