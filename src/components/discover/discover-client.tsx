"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Search, Share2, Users } from "lucide-react";
import { Badge, Card, Input } from "@/components/ui/primitives";
import { ShareModal } from "@/components/shared/share-modal";
import type { Category, Collection, Playlist, PublicProfile } from "@/types/domain";

interface DiscoverPlaylist extends Playlist {
  creator: PublicProfile | null;
}

interface DiscoverCollection extends Collection {
  creator: PublicProfile | null;
}

export function DiscoverClient({
  playlists,
  collections,
  categories,
  popularCreators,
}: {
  playlists: DiscoverPlaylist[];
  collections: DiscoverCollection[];
  categories: Category[];
  popularCreators: {
    profile: PublicProfile;
    playlistCount: number;
    followerCount: number;
  }[];
}) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [shareItem, setShareItem] = useState<{
    title: string;
    url: string;
    id: string;
  } | null>(null);

  const filteredPlaylists = useMemo(() => {
    let list = [...playlists];
    if (activeCategory === "trending") {
      list.sort((a, b) => b.openCount + b.shareCount - (a.openCount + a.shareCount));
    } else if (activeCategory !== "all") {
      list = list.filter((p) => p.categorySlug === activeCategory);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [playlists, activeCategory, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">Discover Playlists</h1>
          <p className="text-sm opacity-75 mt-1">
            Browse community-curated YouTube playlists across India & beyond.
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="h-4 w-4 absolute left-3.5 top-3 opacity-50" />
          <Input
            placeholder="Search Bollywood, Punjabi, Road Trip..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
            activeCategory === "all"
              ? "bg-violet-600 text-white"
              : "elevated-surface opacity-80 hover:opacity-100"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={() => setActiveCategory(cat.slug)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              activeCategory === cat.slug
                ? "bg-violet-600 text-white"
                : "elevated-surface opacity-80 hover:opacity-100"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Playlists Grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">
          {activeCategory === "all"
            ? "Recently Published Playlists"
            : `${categories.find((c) => c.slug === activeCategory)?.name || ""} Playlists`}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlaylists.map((pl) => (
            <Card key={pl.id} className="flex flex-col justify-between gap-4">
              <div>
                <div
                  className={`h-24 rounded-xl bg-gradient-to-br ${pl.coverGradient} p-3.5 flex items-end justify-between text-white mb-3`}
                >
                  <span className="text-[11px] uppercase font-semibold bg-black/30 px-2.5 py-0.5 rounded-full">
                    {pl.categorySlug}
                  </span>
                  <a
                    href={pl.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-white text-slate-950 px-3 py-1 text-xs font-bold"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <Link href={`/p/${pl.slug}`} className="font-semibold hover:text-violet-400">
                  {pl.title}
                </Link>
                <p className="text-xs opacity-70 line-clamp-2 mt-1">{pl.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                {pl.creator ? (
                  <Link href={`/@${pl.creator.username}`} className="text-violet-400 hover:underline">
                    @{pl.creator.username}
                  </Link>
                ) : (
                  <span className="opacity-60">Community</span>
                )}
                <div className="flex items-center gap-3">
                  <span className="opacity-60">{pl.openCount} opens</span>
                  <button
                    type="button"
                    aria-label="Share playlist"
                    onClick={() =>
                      setShareItem({ title: pl.title, url: `/p/${pl.slug}`, id: pl.id })
                    }
                    className="hover:text-violet-400 cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Public Collections & Popular Creators */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold">Community Collections</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {collections.slice(0, 4).map((col) => (
              <Card key={col.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{col.name}</h3>
                  <Badge>{col.playlistIds.length} playlists</Badge>
                </div>
                <p className="text-xs opacity-75">{col.description}</p>
                {col.creator && (
                  <Link href={`/@${col.creator.username}`} className="text-xs text-violet-400 hover:underline">
                    by @{col.creator.username}
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Users className="h-5 w-5 text-violet-400" />
            Popular Creators
          </h2>
          <div className="space-y-3">
            {popularCreators.map(({ profile, playlistCount, followerCount }) => (
              <Link key={profile.id} href={`/@${profile.username}`}>
                <Card className="p-4 flex items-center justify-between hover:border-violet-500/40">
                  <div>
                    <div className="font-semibold text-sm">{profile.displayName}</div>
                    <div className="text-xs opacity-65">@{profile.username}</div>
                  </div>
                  <div className="text-right text-xs opacity-75">
                    <div>{playlistCount} playlists</div>
                    <div>{followerCount} followers</div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {shareItem && (
        <ShareModal
          open={Boolean(shareItem)}
          onClose={() => setShareItem(null)}
          title={shareItem.title}
          shareUrl={shareItem.url}
          playlistId={shareItem.id}
        />
      )}
    </div>
  );
}
