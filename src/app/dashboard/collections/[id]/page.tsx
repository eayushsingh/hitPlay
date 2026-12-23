import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { getUserPlaylists } from "@/lib/db/repository";
import { CollectionDetailClient } from "@/components/dashboard/collection-detail";

export const dynamic = "force-dynamic";

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return null;

  const db = readDb();
  const col = db.collections.find((c) => c.id === id);
  if (!col) notFound();

  const isOwner = col.userId === user.id || user.role === "admin";
  const isCollaborator = col.collaboratorIds.includes(user.id);
  if (!isOwner && !isCollaborator && !col.isPublic) {
    notFound();
  }

  const playlists = col.playlistIds
    .map((pid) => db.playlists.find((p) => p.id === pid))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const { playlists: userPlaylists } = getUserPlaylists(user.id);

  return (
    <CollectionDetailClient
      initialCollection={col}
      initialPlaylists={playlists}
      availablePlaylists={userPlaylists}
      isOwner={isOwner}
    />
  );
}
