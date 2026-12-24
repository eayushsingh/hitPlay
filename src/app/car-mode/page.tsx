import Link from "next/link";
import { AlertTriangle, ArrowLeft, Car, ExternalLink, Heart, Play, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { getUserCollections, getUserPlaylists } from "@/lib/db/repository";
import { HitrideLogo } from "@/components/shared/hitride-logo";
import type { Playlist } from "@/types/domain";

export const dynamic = "force-dynamic";

function getCarLaunchUrl(pl: Playlist): { url: string; label: string; isNewestFirst: boolean } {
  const tracks = pl.tracks || [];
  const order = pl.trackOrder || "bottom_to_top";
  if (tracks.length > 0 && order === "bottom_to_top") {
    const newest = tracks[tracks.length - 1];
    return {
      url: newest.url,
      label: `${tracks.length} tracks · Starts from newest`,
      isNewestFirst: true,
    };
  }
  return {
    url: pl.externalUrl,
    label: tracks.length > 0 ? `${tracks.length} tracks · YouTube` : "Opens YouTube",
    isNewestFirst: false,
  };
}

export default async function CarModePage() {
  const user = await getCurrentUser();
  const db = readDb();

  const userPlaylists = user
    ? getUserPlaylists(user.id, { sort: "recent_opened" }).playlists
    : db.playlists.filter((p) => p.isPublic).slice(0, 6);

  const favIds = user
    ? new Set(db.favorites.filter((f) => f.userId === user.id).map((f) => f.playlistId))
    : new Set<string>();

  const favoritePlaylists = userPlaylists.filter((p) => favIds.has(p.id));
  const driveCollections = user
    ? getUserCollections(user.id).filter((c) => c.isCarMode || c.isPublic)
    : db.collections.filter((c) => c.isPublic && c.isCarMode);

  const roadTripPlaylists = db.playlists.filter(
    (p) => p.isPublic && p.categorySlug === "road-trip"
  );

  return (
    <main className="min-h-screen bg-[#04060E] text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4">
          <Link
            href={user ? "/dashboard" : "/"}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-5 py-3.5 text-base font-bold hover:bg-white/15"
          >
            <ArrowLeft className="h-5 w-5" />
            Exit Car Mode
          </Link>
          <div className="flex items-center gap-3">
            <HitrideLogo size="sm" showWordmark={false} />
            <div className="flex items-center gap-2 text-lg sm:text-xl font-bold">
              <Car className="h-6 w-6 text-blue-400" />
              <span>CAR MODE</span>
            </div>
          </div>
        </header>

        {/* Safety Disclaimer */}
        <div
          role="note"
          className="rounded-2xl border-2 border-amber-400/50 bg-amber-500/15 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="h-6 w-6 text-amber-300 shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base font-medium text-amber-100">
            Safety First: Select your playlist before starting your journey or use
            compatible hands-free controls. Never browse or interact with screens
            while driving. Playback opens in your official music app or browser.
          </p>
        </div>

        {/* My Drive Collections */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold">My Drive Collections</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {driveCollections.map((col) => {
              const firstPlaylist = db.playlists.find(
                (p) => p.id === col.playlistIds[0]
              );
              const launch = firstPlaylist ? getCarLaunchUrl(firstPlaylist) : null;
              return (
                <div
                  key={col.id}
                  className={`rounded-3xl bg-gradient-to-br ${col.coverGradient} p-6 flex flex-col justify-between min-h-[150px] shadow-xl`}
                >
                  <div>
                    <div className="text-2xl font-extrabold">{col.name}</div>
                    <div className="text-sm opacity-90 mt-1">
                      {col.playlistIds.length} playlists
                    </div>
                  </div>
                  {launch ? (
                    <a
                      href={launch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center justify-center gap-2 rounded-2xl bg-black/75 hover:bg-black text-white py-3.5 px-5 text-base font-bold"
                    >
                      <Play className="h-5 w-5 fill-white" />
                      {launch.isNewestFirst ? "Play Newest First" : "Play First Playlist"}
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      href={`/dashboard/collections/${col.id}`}
                      className="mt-4 inline-flex items-center justify-center rounded-2xl bg-black/60 py-3 px-4 text-sm font-bold"
                    >
                      Open Collection
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Favorite Playlists */}
        {favoritePlaylists.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
              <Heart className="h-6 w-6 text-rose-400 fill-rose-400" />
              Favorite Playlists
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {favoritePlaylists.map((pl) => {
                const launch = getCarLaunchUrl(pl);
                return (
                  <a
                    key={pl.id}
                    href={launch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-3xl bg-[#11172D] border-2 border-white/15 hover:border-violet-400 p-6 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-xl font-bold truncate">{pl.title}</div>
                      <div className="text-sm text-violet-300 uppercase mt-1 flex items-center gap-1.5">
                        {pl.categorySlug} · {launch.label}
                        {launch.isNewestFirst && <Sparkles className="h-3.5 w-3.5" />}
                      </div>
                    </div>
                    <span className="h-14 w-14 rounded-2xl bg-violet-600 flex items-center justify-center shrink-0">
                      <Play className="h-7 w-7 fill-white" />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Recent & Road Trip Playlists */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold">
            Quick Launch — Recent & Road Trip
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[...userPlaylists, ...roadTripPlaylists]
              .filter((pl, idx, arr) => arr.findIndex((x) => x.id === pl.id) === idx)
              .slice(0, 6)
              .map((pl) => {
                const launch = getCarLaunchUrl(pl);
                return (
                  <a
                    key={pl.id}
                    href={launch.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-3xl bg-[#11172D] border-2 border-white/15 hover:border-blue-400 p-6 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-lg sm:text-xl font-bold truncate">
                        {pl.title}
                      </div>
                      <div className="text-xs sm:text-sm opacity-75 uppercase mt-1">
                        {pl.categorySlug} · {launch.label}
                      </div>
                    </div>
                    <span className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0">
                      <ExternalLink className="h-6 w-6" />
                    </span>
                  </a>
                );
              })}
          </div>
        </section>
      </div>
    </main>
  );
}
