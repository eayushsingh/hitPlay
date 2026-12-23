import Link from "next/link";
import { Heart } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getUserPlaylists } from "@/lib/db/repository";
import { Button, Card, EmptyState } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const { playlists, favoriteIds } = getUserPlaylists(user.id);
  const favSet = new Set(favoriteIds);
  const favPlaylists = playlists.filter((p) => favSet.has(p.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Favorite Playlists</h1>
        <p className="text-sm opacity-70">
          Your starred playlists for instant access in Dashboard and Car Mode.
        </p>
      </div>

      {favPlaylists.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="No favorite playlists yet"
          description="Tap the heart icon on any playlist to pin it here."
          action={
            <Link href="/dashboard/playlists">
              <Button>Browse My Playlists</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favPlaylists.map((pl) => (
            <Card key={pl.id} className="space-y-3">
              <div
                className={`h-24 rounded-xl bg-gradient-to-br ${pl.coverGradient} p-3 flex items-end justify-between text-white`}
              >
                <span className="text-xs font-semibold uppercase">{pl.categorySlug}</span>
                <Heart className="h-4 w-4 fill-white" />
              </div>
              <Link href={`/p/${pl.slug}`} className="font-semibold block truncate hover:text-violet-400">
                {pl.title}
              </Link>
              <a
                href={pl.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-violet-400 hover:underline inline-block"
              >
                Open Playlist →
              </a>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
