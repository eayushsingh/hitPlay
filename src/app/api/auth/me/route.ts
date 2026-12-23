import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth/session";
import { updateDb } from "@/lib/db/local-store";
import { toPublicProfile } from "@/lib/db/repository";
import { profileUpdateSchema } from "@/lib/validation/schemas";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: toPublicProfile(user) });
}

export async function PATCH(req: Request) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    const result = updateDb((db) => {
      const conflict = db.users.some(
        (u) => u.id !== current.id && u.username === parsed.data.username
      );
      if (conflict) {
        return { error: "Username is already taken." };
      }

      const idx = db.users.findIndex((u) => u.id === current.id);
      if (idx === -1) return { error: "User not found" };

      db.users[idx] = {
        ...db.users[idx],
        displayName: parsed.data.displayName,
        username: parsed.data.username,
        bio: parsed.data.bio,
        location: parsed.data.location || undefined,
        avatarUrl: parsed.data.avatarUrl || undefined,
        isPublic: parsed.data.isPublic,
        socialLinks: parsed.data.socialLinks || db.users[idx].socialLinks,
        updatedAt: new Date().toISOString(),
      };

      return { user: toPublicProfile(db.users[idx]) };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }
    return NextResponse.json({ user: result.user });
  } catch {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export async function DELETE() {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  updateDb((db) => {
    db.users = db.users.filter((u) => u.id !== current.id);
    db.playlists = db.playlists.filter((p) => p.userId !== current.id);
    db.collections = db.collections.filter((c) => c.userId !== current.id);
    db.favorites = db.favorites.filter((f) => f.userId !== current.id);
    db.follows = db.follows.filter(
      (f) => f.followerId !== current.id && f.followingId !== current.id
    );
  });

  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
