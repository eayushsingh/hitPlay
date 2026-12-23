import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { trackEvent } from "@/lib/analytics/tracker";
import { updateDb } from "@/lib/db/local-store";
import { getUserCollections } from "@/lib/db/repository";
import { pickGradient, slugify } from "@/lib/utils";
import { collectionInputSchema } from "@/lib/validation/schemas";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ collections: getUserCollections(user.id) });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = collectionInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid collection input" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const collection = updateDb((db) => {
      const created = {
        id: `col-${crypto.randomUUID().slice(0, 8)}`,
        userId: user.id,
        slug: `${slugify(parsed.data.name) || "collection"}-${crypto
          .randomBytes(2)
          .toString("hex")}`,
        name: parsed.data.name,
        description: parsed.data.description,
        coverGradient: parsed.data.coverGradient || pickGradient(parsed.data.name),
        isPublic: parsed.data.isPublic,
        isCarMode: parsed.data.isCarMode,
        isFeatured: false,
        isCollaborative: parsed.data.isCollaborative,
        playlistIds: [],
        collaboratorIds: [],
        createdAt: now,
        updatedAt: now,
      };
      db.collections.unshift(created);
      return created;
    });

    trackEvent("collection_created", user.id, { collectionId: collection.id });
    return NextResponse.json({ collection }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create collection" }, { status: 500 });
  }
}
