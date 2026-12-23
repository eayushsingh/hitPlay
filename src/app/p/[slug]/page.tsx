import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Disc3 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb, updateDb } from "@/lib/db/local-store";
import {
  fetchYouTubePlaylistTracks,
  parseYouTubePlaylistUrl,
} from "@/lib/platforms/youtube";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { PublicPlaylistActions } from "@/components/playlist/public-playlist-actions";
import { PlaylistTracksViewer } from "@/components/playlist/playlist-tracks-viewer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = readDb();
  const pl = db.playlists.find((p) => p.slug === slug && p.isPublic);
  if (!pl) {
    return { title: "Playlist Not Found" };
  }
  return {
    title: pl.title,
    description: pl.description || `Listen to ${pl.title} organized on HITRIDE.`,
    alternates: { canonical: `/p/${pl.slug}` },
    openGraph: {
      title: `${pl.title} | HITRIDE`,
      description: pl.description || "Organized on HITRIDE — Your Music. Your Ride. Your Vibe.",
      type: "music.playlist",
    },
  };
}

export default async function PublicPlaylistPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const db = readDb();
  const pl = db.playlists.find((p) => p.slug === slug);

  if (!pl || (!pl.isPublic && pl.userId !== user?.id)) {
    notFound();
  }

  // Auto-sync tracks on first view if not yet cached
  let tracks = pl.tracks || [];
  if (tracks.length === 0 && pl.platform === "youtube") {
    const sync = await fetchYouTubePlaylistTracks(pl.externalId);
    if (sync.tracks.length > 0) {
      tracks = sync.tracks;
      const now = new Date().toISOString();
      updateDb((store) => {
        const target = store.playlists.find((p) => p.id === pl.id);
        if (target) {
          target.tracks = sync.tracks;
          if (!target.trackOrder) target.trackOrder = "bottom_to_top";
          target.lastSyncedAt = now;
        }
      });
    }
  }

  const creator = db.users.find((u) => u.id === pl.userId);
  const parsed = parseYouTubePlaylistUrl(pl.externalUrl);
  const trackOrder = pl.trackOrder || "bottom_to_top";
  const canEditOrder = Boolean(user && (user.id === pl.userId || user.role === "admin"));
  const newestTrack = tracks.length > 0 ? tracks[tracks.length - 1] : null;
  const primaryLaunchUrl =
    trackOrder === "bottom_to_top" && newestTrack ? newestTrack.url : pl.externalUrl;

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_65%)]" />
      <Navbar isAuthenticated={Boolean(user)} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 relative">
        {/* Apple Music-inspired Hero Header */}
        <section className="rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-2xl p-6 sm:p-8 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.75)]">
          <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-start md:items-center">
            <div
              className={`h-44 w-44 sm:h-52 sm:w-52 rounded-2xl bg-gradient-to-br ${pl.coverGradient} p-5 flex flex-col justify-between text-white shadow-2xl shrink-0 ring-1 ring-white/15`}
            >
              <span className="text-[10px] uppercase tracking-widest font-semibold bg-black/30 backdrop-blur px-2.5 py-1 rounded-full w-fit">
                {pl.categorySlug}
              </span>
              <div className="flex items-end justify-between">
                <Disc3 className="h-8 w-8 opacity-90" />
                <span className="text-xs font-mono opacity-85">
                  {tracks.length > 0 ? `${tracks.length} tracks` : "YouTube"}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs font-medium uppercase tracking-widest text-violet-300/90">
                  {trackOrder === "bottom_to_top"
                    ? "Synchronized · Bottom → Top"
                    : "Synchronized · Top → Bottom"}
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
                  {pl.title}
                </h1>
                {pl.description && (
                  <p className="text-sm sm:text-base opacity-75 max-w-2xl leading-relaxed">
                    {pl.description}
                  </p>
                )}
              </div>

              {creator && creator.isPublic && (
                <div className="text-xs opacity-70">
                  Curated by{" "}
                  <Link
                    href={`/@${creator.username}`}
                    className="text-white hover:text-violet-300 font-medium underline underline-offset-4"
                  >
                    {creator.displayName} (@{creator.username})
                  </Link>
                </div>
              )}

              {pl.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {pl.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white/[0.05] border border-white/[0.08] px-2.5 py-0.5 text-[11px] opacity-80"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-1">
                <PublicPlaylistActions
                  playlistId={pl.id}
                  title={pl.title}
                  slug={pl.slug}
                  externalUrl={primaryLaunchUrl}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Player + Full Video List */}
        <section className="rounded-3xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl p-5 sm:p-8">
          <PlaylistTracksViewer
            playlistId={pl.id}
            playlistTitle={pl.title}
            externalId={pl.externalId}
            fallbackEmbedUrl={parsed.embedUrl}
            initialTracks={tracks}
            initialOrder={trackOrder}
            canEditOrder={canEditOrder}
          />
        </section>
      </main>
      <Footer />
    </div>
  );
}
