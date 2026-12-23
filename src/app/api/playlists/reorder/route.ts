import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { updateDb } from "@/lib/db/local-store";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { orderedIds?: string[] };
    const orderedIds = body.orderedIds;
    if (!Array.isArray(orderedIds)) {
      return NextResponse.json({ error: "orderedIds must be an array" }, { status: 400 });
    }

    updateDb((db) => {
      orderedIds.forEach((id, index) => {
        const pl = db.playlists.find((p) => p.id === id && p.userId === user.id);
        if (pl) {
          pl.sortPosition = index;
        }
      });
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Reorder failed" }, { status: 500 });
  }
}
