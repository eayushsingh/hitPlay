import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { trackEvent } from "@/lib/analytics/tracker";
import { updateDb } from "@/lib/db/local-store";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { targetUserId } = (await req.json()) as { targetUserId?: string };
    if (!targetUserId || targetUserId === user.id) {
      return NextResponse.json({ error: "Invalid target user" }, { status: 400 });
    }

    const result = updateDb((db) => {
      const target = db.users.find((u) => u.id === targetUserId && u.isPublic);
      if (!target) return { error: "Profile not found" };

      const idx = db.follows.findIndex(
        (f) => f.followerId === user.id && f.followingId === targetUserId
      );
      if (idx >= 0) {
        db.follows.splice(idx, 1);
        return { following: false };
      } else {
        db.follows.push({
          followerId: user.id,
          followingId: targetUserId,
          createdAt: new Date().toISOString(),
        });
        return { following: true };
      }
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    if (result.following) {
      trackEvent("user_followed", user.id, { targetUserId });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Follow action failed" }, { status: 500 });
  }
}
