"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  Car,
  Compass,
  FolderHeart,
  Home,
  ListMusic,
  Play,
  QrCode,
  Search,
  User,
} from "lucide-react";
import { CommandSearchModal } from "@/components/shared/command-search";
import type { Category, Playlist, PublicProfile } from "@/types/domain";

interface PublicPlaylistWithCreator extends Playlist {
  creator: PublicProfile | null;
}

const POSTER_THEMES = [
  { bg: "from-amber-400 via-yellow-500 to-amber-600", offset: "mt-6" },
  { bg: "from-pink-500 via-rose-500 to-fuchsia-600", offset: "mt-0" },
  { bg: "from-orange-500 via-red-500 to-rose-600", offset: "mt-8" },
  { bg: "from-blue-500 via-indigo-500 to-violet-600", offset: "mt-2" },
  { bg: "from-emerald-400 via-teal-500 to-cyan-600", offset: "mt-5" },
];

export function HomeShowcase({
  playlists,
  categories,
  isAuthenticated,
}: {
  playlists: PublicPlaylistWithCreator[];
  categories: Category[];
  isAuthenticated: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchOpen, setSearchOpen] = useState(false);

  const filterCategories = useMemo(
    () => [
      { slug: "all", name: "All Rides" },
      ...categories.filter((c) => c.slug !== "trending").slice(0, 6),
    ],
    [categories]
  );

  const activePlaylists = useMemo(() => {
    const list =
      selectedCategory === "all"
        ? playlists
        : playlists.filter((p) => p.categorySlug === selectedCategory);
    return list.length > 0 ? list : playlists;
  }, [playlists, selectedCategory]);

  const activeCategoryName =
    filterCategories.find((c) => c.slug === selectedCategory)?.name || "All Rides";

  const leadPlaylist = activePlaylists[0];

  return (
    <>
      <div className="max-w-[1440px] mx-auto flex">
        {/* Slim Left Icon Rail (Desktop) */}
        <aside
          aria-label="Quick navigation rail"
          className="hidden lg:flex flex-col items-center gap-6 w-16 shrink-0 py-8 border-r border-white/[0.06]"
        >
          <Link
            href="/"
            title="Home"
            className="p-2.5 rounded-xl bg-white/10 text-white"
          >
            <Home className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            title="Quick Search (Cmd+K)"
            className="p-2.5 rounded-xl opacity-55 hover:opacity-100 hover:bg-white/[0.06] cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>
          <Link
            href="/discover"
            title="Discover Playlists"
            className="p-2.5 rounded-xl opacity-55 hover:opacity-100 hover:bg-white/[0.06]"
          >
            <Compass className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/playlists"
            title="My Library"
            className="p-2.5 rounded-xl opacity-55 hover:opacity-100 hover:bg-white/[0.06]"
          >
            <ListMusic className="h-4 w-4" />
          </Link>
          <Link
            href="/car-mode"
            title="Car Mode"
            className="p-2.5 rounded-xl opacity-55 hover:opacity-100 hover:bg-white/[0.06]"
          >
            <Car className="h-4 w-4" />
          </Link>
          <Link
            href={isAuthenticated ? "/dashboard" : "/login"}
            title="Account"
            className="p-2.5 rounded-xl opacity-55 hover:opacity-100 hover:bg-white/[0.06]"
          >
            <User className="h-4 w-4" />
          </Link>
        </aside>

        {/* Main Editorial Stage */}
        <div className="flex-1 min-w-0 px-4 sm:px-8 py-6 sm:py-8 space-y-10">
          {/* Category Filter Pills */}
          <div className="space-y-3">
            <div className="text-[11px] uppercase tracking-[0.18em] opacity-50 font-semibold">
              Home Screen Suggestions
            </div>
            <div className="flex flex-wrap gap-2">
              {filterCategories.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-white text-slate-950 shadow-sm"
                        : "bg-white/[0.04] border border-white/10 opacity-75 hover:opacity-100"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Hero Showcase + 5 Staggered Vertical Poster Cards */}
          <section className="rounded-3xl bg-[#09090d] border border-white/[0.07] p-6 sm:p-10 overflow-hidden relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-5 z-10">
                <div className="text-[11px] uppercase tracking-[0.2em] text-violet-300/80 font-semibold">
                  {selectedCategory === "all"
                    ? "Trending Playlist Hub"
                    : `${activeCategoryName} · Bottom → Top Synced`}
                </div>

                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.06]">
                  {selectedCategory === "all" ? (
                    <>Your Music. Organized. Ready to Ride.</>
                  ) : (
                    <>{activeCategoryName} Hits</>
                  )}
                </h1>

                <p className="text-xs sm:text-sm uppercase tracking-wider opacity-65 leading-relaxed">
                  All your favorite playlists. One beautiful place. Starts from
                  your newest YouTube saves first.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={leadPlaylist ? `/p/${leadPlaylist.slug}` : "/discover"}
                    className="inline-flex items-center gap-2.5 rounded-full bg-white text-slate-950 hover:bg-slate-200 px-6 py-3 text-xs font-bold tracking-wider uppercase transition-colors shadow-lg"
                  >
                    <Play className="h-3.5 w-3.5 fill-slate-950" />
                    Explore Playlists
                  </Link>
                  <Link
                    href={isAuthenticated ? "/dashboard" : "/register"}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] px-5 py-3 text-xs font-semibold tracking-wider uppercase transition-colors"
                  >
                    Get Started Free
                  </Link>
                </div>
              </div>

              {/* 5 Staggered Vertical Poster Cards */}
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-5 gap-3 items-start">
                {Array.from({ length: 5 }).map((_, idx) => {
                  const pl = activePlaylists[idx % activePlaylists.length];
                  const theme = POSTER_THEMES[idx % POSTER_THEMES.length];
                  if (!pl) return null;
                  return (
                    <Link
                      key={`${pl.id}-${idx}`}
                      href={`/p/${pl.slug}`}
                      className={`group relative rounded-2xl bg-gradient-to-b ${theme.bg} h-52 sm:h-64 p-3.5 flex flex-col justify-between overflow-hidden shadow-xl transition-transform duration-300 hover:-translate-y-1.5 ${
                        idx >= 2 ? "hidden sm:flex" : "flex"
                      } ${theme.offset}`}
                    >
                      <div className="flex items-center justify-between text-white">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-black/35 backdrop-blur px-2 py-0.5 rounded-full">
                          {pl.categorySlug}
                        </span>
                        <span className="h-7 w-7 rounded-full bg-black/35 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Play className="h-3 w-3 fill-white" />
                        </span>
                      </div>
                      <div className="bg-gradient-to-t from-black/85 via-black/45 to-transparent -mx-3.5 -mb-3.5 p-3.5 pt-8 text-white">
                        <div className="text-xs font-bold leading-snug line-clamp-2">
                          {pl.title}
                        </div>
                        <div className="text-[10px] opacity-75 mt-0.5 truncate">
                          @{pl.creator?.username || "hitride"}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4 Tinted Bento Feature Cards (ListenFree Product Updates style) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] uppercase tracking-[0.2em] opacity-55 font-semibold">
                Built For Your Ride
              </h2>
              <Link href="/car-mode" className="text-xs opacity-60 hover:opacity-100">
                Launch Car Mode →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                href="/discover"
                className="rounded-2xl p-5 border border-amber-500/20 bg-gradient-to-b from-amber-500/[0.12] to-[#09090d] hover:border-amber-400/40 transition-colors space-y-3"
              >
                <span className="inline-block rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Synced
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="h-8 w-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center">
                    <ArrowDownUp className="h-4 w-4" />
                  </span>
                  <h3 className="font-bold text-base">Bottom → Top</h3>
                </div>
                <p className="text-xs opacity-70 leading-relaxed">
                  YouTube puts new saves at the bottom. HITRIDE reverses the
                  queue so your newest tracks play first.
                </p>
              </Link>

              <Link
                href="/car-mode"
                className="rounded-2xl p-5 border border-rose-500/20 bg-gradient-to-b from-rose-500/[0.12] to-[#09090d] hover:border-rose-400/40 transition-colors space-y-3"
              >
                <span className="inline-block rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                  Driving Ready
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="h-8 w-8 rounded-lg bg-rose-500 text-white flex items-center justify-center">
                    <Car className="h-4 w-4" />
                  </span>
                  <h3 className="font-bold text-base">Car Mode</h3>
                </div>
                <p className="text-xs opacity-70 leading-relaxed">
                  High-contrast, oversized touch buttons to launch your drive
                  collections in one tap before you roll.
                </p>
              </Link>

              <Link
                href="/dashboard/collections"
                className="rounded-2xl p-5 border border-emerald-500/20 bg-gradient-to-b from-emerald-500/[0.12] to-[#09090d] hover:border-emerald-400/40 transition-colors space-y-3"
              >
                <span className="inline-block rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Organize
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="h-8 w-8 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center">
                    <FolderHeart className="h-4 w-4" />
                  </span>
                  <h3 className="font-bold text-base">Smart Collections</h3>
                </div>
                <p className="text-xs opacity-70 leading-relaxed">
                  Group playlists into Morning Drive, Night Drive, Highway Vibes,
                  or invite friends to collaborate.
                </p>
              </Link>

              <Link
                href="/@hitesh"
                className="rounded-2xl p-5 border border-violet-500/20 bg-gradient-to-b from-violet-500/[0.12] to-[#09090d] hover:border-violet-400/40 transition-colors space-y-3"
              >
                <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                  Social
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="h-8 w-8 rounded-lg bg-violet-500 text-white flex items-center justify-center">
                    <QrCode className="h-4 w-4" />
                  </span>
                  <h3 className="font-bold text-base">QR & WhatsApp</h3>
                </div>
                <p className="text-xs opacity-70 leading-relaxed">
                  Claim your public @username profile and share any playlist
                  with scannable QR codes & WhatsApp links.
                </p>
              </Link>
            </div>
          </section>
        </div>
      </div>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
