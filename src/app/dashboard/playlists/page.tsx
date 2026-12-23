import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { getUserCollections, getUserPlaylists } from "@/lib/db/repository";
import { PlaylistsManager } from "@/components/dashboard/playlists-manager";

export const dynamic = "force-dynamic";

export default async function MyPlaylistsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const db = readDb();
  const { playlists, favoriteIds } = getUserPlaylists(user.id, { sort: "newest" });
  const collections = getUserCollections(user.id);

  return (
    <PlaylistsManager
      initialPlaylists={playlists}
      initialFavoriteIds={favoriteIds}
      categories={db.categories.filter((c) => c.isActive)}
      collections={collections}
    />
  );
}
