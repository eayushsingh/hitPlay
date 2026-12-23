import Link from "next/link";
import { Car, FolderHeart, Heart, ListMusic, Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import {
  getPublicDiscoverData,
  getUserCollections,
  getUserPlaylists,
} from "@/lib/db/repository";
import { Button, Card } from "@/components/ui/primitives";
import { formatRelativeDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const { playlists, favoriteIds } = getUserPlaylists(user.id, { sort: "newest" });
  const collections = getUserCollections(user.id);
  const favSet = new Set(favoriteIds);
  const recentlyOpened = [...playlists]
    .filter((p) => p.lastOpenedAt)
    .sort(
      (a, b) =>
        new Date(b.lastOpenedAt!).getTime() - new Date(a.lastOpenedAt!).getTime()
    )
    .slice(0, 3);
  const discover = getPublicDiscoverData();
  const db = readDb();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Welcome back, {user.displayName}
          </h1>
          <p className="text-sm opacity-70 mt-1">
            All your playlists and drive collections, one tap away.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/car-mode">
            <Button variant="secondary">
              <Car className="h-4 w-4 text-blue-400" />
              Car Mode
            </Button>
          </Link>
          <Link href="/dashboard/playlists">
            <Button>
              <Plus className="h-4 w-4" />
              Quick Add Playlist
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-1">
          <div className="text-xs opacity-70 flex items-center gap-1.5">
            <ListMusic className="h-3.5 w-3.5 text-violet-400" />
            Saved Playlists
          </div>
          <div className="text-2xl font-bold">{playlists.length}</div>
          <div className="text-[11px] opacity-60">
            {user.tier === "free"
              ? `${db.adminSettings.pricing.freePlaylistLimit} max on Free`
              : `${user.tier.toUpperCase()} Plan`}
          </div>
        </Card>
        <Card className="space-y-1">
          <div className="text-xs opacity-70 flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 text-rose-400" />
            Favorites
          </div>
          <div className="text-2xl font-bold">{favoriteIds.length}</div>
        </Card>
        <Card className="space-y-1">
          <div className="text-xs opacity-70 flex items-center gap-1.5">
            <FolderHeart className="h-3.5 w-3.5 text-blue-400" />
            Collections
          </div>
          <div className="text-2xl font-bold">{collections.length}</div>
        </Card>
        <Card className="space-y-1">
          <div className="text-xs opacity-70">Public Profile</div>
          <Link
            href={`/@${user.username}`}
            className="text-sm font-semibold text-violet-400 hover:underline block truncate"
          >
            /@{user.username}
          </Link>
        </Card>
      </div>

      {/* Recently Added */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recently Added Playlists</h2>
          <Link href="/dashboard/playlists" className="text-xs text-violet-400 hover:underline">
            Manage all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {playlists.slice(0, 3).map((pl) => (
            <Card key={pl.id} className="space-y-2.5">
              <div
                className={`h-20 rounded-xl bg-gradient-to-br ${pl.coverGradient} p-3 flex items-end justify-between text-white`}
              >
                <span className="text-[11px] uppercase bg-black/30 px-2 py-0.5 rounded-full">
                  {pl.categorySlug}
                </span>
                {favSet.has(pl.id) && <Heart className="h-4 w-4 fill-white" />}
              </div>
              <Link href={`/p/${pl.slug}`} className="font-semibold text-sm block truncate hover:text-violet-400">
                {pl.title}
              </Link>
              <a
                href={pl.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-violet-400 hover:underline inline-block"
              >
                Open on YouTube →
              </a>
            </Card>
          ))}
        </div>
      </section>

      {/* Recently Opened & Collections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-base font-semibold">Recently Opened</h2>
          {recentlyOpened.length === 0 ? (
            <p className="text-xs opacity-70">
              Open a playlist to see your recent listening shortcuts here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentlyOpened.map((pl) => (
                <div
                  key={pl.id}
                  className="elevated-surface rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{pl.title}</div>
                    <div className="text-[11px] opacity-60">
                      Opened {formatRelativeDate(pl.lastOpenedAt)}
                    </div>
                  </div>
                  <a
                    href={pl.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-violet-400 shrink-0"
                  >
                    Launch
                  </a>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Your Smart Collections</h2>
            <Link href="/dashboard/collections" className="text-xs text-violet-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-2.5">
            {collections.slice(0, 3).map((col) => (
              <Link
                key={col.id}
                href={`/dashboard/collections/${col.id}`}
                className="elevated-surface rounded-xl p-3 flex items-center justify-between hover:border-violet-500/40"
              >
                <div>
                  <div className="text-sm font-medium">{col.name}</div>
                  <div className="text-[11px] opacity-60">
                    {col.playlistIds.length} playlists
                  </div>
                </div>
                {col.isCarMode && (
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full">
                    Car Mode
                  </span>
                )}
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Recommended Discover */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Discover Community Playlists</h2>
          <Link href="/discover" className="text-xs text-violet-400 hover:underline">
            Explore Discover →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {discover.playlists.slice(0, 3).map((pl) => (
            <Link
              key={pl.id}
              href={`/p/${pl.slug}`}
              className="surface-card rounded-2xl p-4 hover:border-violet-500/30"
            >
              <div className="text-xs text-violet-400 uppercase font-semibold">
                {pl.categorySlug}
              </div>
              <div className="font-semibold text-sm mt-1 truncate">{pl.title}</div>
              <div className="text-xs opacity-60 mt-1">
                by @{pl.creator?.username || "creator"}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
