"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowDownUp,
  ExternalLink,
  ListVideo,
  Play,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import type { PlaylistTrack, TrackOrderMode } from "@/types/domain";

export function PlaylistTracksViewer({
  playlistId,
  playlistTitle,
  externalId,
  fallbackEmbedUrl,
  initialTracks,
  initialOrder,
  canEditOrder,
}: {
  playlistId: string;
  playlistTitle: string;
  externalId: string;
  fallbackEmbedUrl?: string;
  initialTracks: PlaylistTrack[];
  initialOrder: TrackOrderMode;
  canEditOrder: boolean;
}) {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<PlaylistTrack[]>(initialTracks);
  const [order, setOrder] = useState<TrackOrderMode>(initialOrder);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [autoplay, setAutoplay] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(60);

  const orderedTracks = useMemo(() => {
    const base = [...tracks].sort((a, b) => a.youtubePosition - b.youtubePosition);
    return order === "bottom_to_top" ? base.reverse() : base;
  }, [tracks, order]);

  const filteredTracks = useMemo(() => {
    if (!search.trim()) return orderedTracks;
    const q = search.trim().toLowerCase();
    return orderedTracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.channelName || "").toLowerCase().includes(q)
    );
  }, [orderedTracks, search]);

  const visibleTracks = useMemo(
    () => filteredTracks.slice(0, visibleCount),
    [filteredTracks, visibleCount]
  );

  const activeTrack = useMemo(() => {
    if (selectedVideoId) {
      return orderedTracks.find((t) => t.videoId === selectedVideoId) || orderedTracks[0];
    }
    return orderedTracks[0];
  }, [orderedTracks, selectedVideoId]);

  const embedSrc = activeTrack
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeTrack.videoId)}?list=${encodeURIComponent(externalId)}${autoplay ? "&autoplay=1" : ""}`
    : fallbackEmbedUrl;

  const handleSetOrder = async (nextOrder: TrackOrderMode) => {
    if (nextOrder === order) return;
    setOrder(nextOrder);
    setSelectedVideoId(null);
    setAutoplay(false);
    setVisibleCount(60);

    if (canEditOrder) {
      await fetch(`/api/playlists/${playlistId}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_order", trackOrder: nextOrder }),
      }).catch(() => {});
    }

    toast(
      nextOrder === "bottom_to_top"
        ? "Ordered Bottom → Top (Newest saves first)"
        : "Ordered Top → Bottom (Original YouTube order)",
      "info"
    );
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch(`/api/playlists/${playlistId}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not sync tracks from YouTube", "error");
        return;
      }
      setTracks(data.tracks || []);
      setSelectedVideoId(null);
      toast(`Synced ${(data.tracks || []).length} videos from YouTube`, "success");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Apple-grade Embedded Player Stage */}
      {embedSrc && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2 w-2 rounded-full bg-violet-400 animate-pulse shrink-0" />
              <p className="text-xs sm:text-sm text-slate-300 truncate">
                {activeTrack ? (
                  <>
                    <span className="opacity-60 mr-1.5">
                      {order === "bottom_to_top" ? "Starting from newest:" : "Up next:"}
                    </span>
                    <span className="font-medium text-white">{activeTrack.title}</span>
                  </>
                ) : (
                  "Official YouTube Embed"
                )}
              </p>
            </div>
            {activeTrack && (
              <a
                href={activeTrack.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 hover:text-white transition-colors shrink-0"
              >
                Open current track on YouTube
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-black shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)]">
            <iframe
              key={`${activeTrack?.videoId || "playlist"}-${autoplay ? "1" : "0"}`}
              src={embedSrc}
              title={activeTrack?.title || playlistTitle}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}

      {/* Tracklist Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center">
              <ListVideo className="h-4 w-4 text-violet-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight">
                All Playlist Videos
              </h2>
              <p className="text-xs opacity-60 tabular-nums">
                {orderedTracks.length} playable tracks · Click any video to open in YouTube
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Apple-style Segmented Control */}
            <div
              role="group"
              aria-label="Track order"
              className="inline-flex items-center p-1 rounded-full bg-white/[0.05] border border-white/[0.08]"
            >
              <button
                type="button"
                onClick={() => handleSetOrder("bottom_to_top")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  order === "bottom_to_top"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                <ArrowDownUp className="h-3 w-3" />
                Bottom → Top
              </button>
              <button
                type="button"
                onClick={() => handleSetOrder("top_to_bottom")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  order === "top_to_bottom"
                    ? "bg-white text-slate-950 shadow-sm"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                Top → Bottom
              </button>
            </div>

            <button
              type="button"
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync All"}
            </button>
          </div>
        </div>

        {/* Search inside playlist */}
        {orderedTracks.length > 8 && (
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3.5 top-3 opacity-45" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(60);
              }}
              placeholder={`Search across ${orderedTracks.length} videos...`}
              className="w-full h-10 rounded-xl pl-10 pr-4 text-sm bg-white/[0.04] border border-white/[0.08] focus:outline-none focus:ring-2 focus:ring-violet-500/60 placeholder:opacity-45"
            />
          </div>
        )}

        {/* Track Rows */}
        {filteredTracks.length === 0 ? (
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-8 text-center space-y-2">
            <p className="text-sm opacity-75">
              {orderedTracks.length === 0
                ? "No videos synced yet. Click Sync All above to load every video in this playlist."
                : "No videos match your search."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
            {visibleTracks.map((track, idx) => {
              const isActive = activeTrack?.videoId === track.videoId;
              const isNewest =
                track.youtubePosition === tracks.length - 1 && tracks.length > 1;
              return (
                <div
                  key={track.id}
                  className={`group flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2.5 sm:py-3 transition-colors ${
                    isActive
                      ? "bg-violet-500/[0.09]"
                      : "hover:bg-white/[0.04]"
                  }`}
                >
                  {/* Entire primary area (index, thumbnail, title) opens directly in YouTube */}
                  <a
                    href={track.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0"
                  >
                    <span className="w-8 text-right text-xs font-mono tabular-nums opacity-45 group-hover:opacity-90 shrink-0">
                      {idx + 1}
                    </span>

                    <div className="relative h-12 w-21 sm:h-13 sm:w-24 rounded-lg overflow-hidden bg-black/60 shrink-0 ring-1 ring-white/10">
                      <Image
                        src={track.thumbnailUrl}
                        alt={track.title}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="h-4 w-4 text-white" />
                      </span>
                      {track.duration && (
                        <span className="absolute bottom-1 right-1 rounded px-1 py-0.5 text-[10px] font-mono bg-black/80 text-white leading-none">
                          {track.duration}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-medium tracking-tight truncate group-hover:text-violet-300 transition-colors">
                          {track.title}
                        </span>
                        {isNewest && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 border border-violet-400/30 px-2 py-0.5 text-[10px] font-semibold text-violet-300 shrink-0">
                            <Sparkles className="h-2.5 w-2.5" />
                            Newest
                          </span>
                        )}
                      </div>
                      <div className="text-xs opacity-55 truncate">
                        {track.channelName || "YouTube"} · YouTube #{track.youtubePosition + 1}
                      </div>
                    </div>
                  </a>

                  {/* Secondary action: preview in embedded player */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedVideoId(track.videoId);
                      setAutoplay(true);
                    }}
                    title="Preview inside HITRIDE player"
                    className="shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium bg-white/[0.05] hover:bg-white hover:text-slate-950 transition-colors cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span className="hidden sm:inline">Preview</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Load more / Show all */}
        {visibleTracks.length < filteredTracks.length && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 100)}
              className="rounded-full px-5 py-2 text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] transition-colors cursor-pointer"
            >
              Show 100 more ({filteredTracks.length - visibleTracks.length} remaining)
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filteredTracks.length)}
              className="rounded-full px-5 py-2 text-xs font-medium text-violet-300 hover:text-white transition-colors cursor-pointer"
            >
              Show all {filteredTracks.length}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
