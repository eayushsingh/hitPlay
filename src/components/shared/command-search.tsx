"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Car, Compass, Disc3, Search, X } from "lucide-react";

interface QuickPlaylist {
  id: string;
  slug: string;
  title: string;
  categorySlug: string;
}

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<QuickPlaylist[]>([]);

  useEffect(() => {
    if (!open) return;
    fetch(`/api/discover?search=${encodeURIComponent(query)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.playlists) {
          setResults(data.playlists.slice(0, 6));
        }
      })
      .catch(() => {});
  }, [open, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#0e0e13] border border-white/12 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-13 border-b border-white/10">
          <Search className="h-4 w-4 opacity-50 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search playlists, Bollywood, Punjabi, Road Trip..."
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder:opacity-45"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3 space-y-3 max-h-96 overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/car-mode"
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] px-3 py-2.5 text-xs font-medium"
            >
              <Car className="h-4 w-4 text-blue-400" />
              Open Car Mode
            </Link>
            <Link
              href="/discover"
              onClick={onClose}
              className="flex items-center gap-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] px-3 py-2.5 text-xs font-medium"
            >
              <Compass className="h-4 w-4 text-violet-400" />
              Browse Discover
            </Link>
          </div>

          <div className="space-y-1">
            <div className="px-2 text-[10px] uppercase tracking-widest opacity-45 font-semibold">
              Playlists
            </div>
            {results.length === 0 ? (
              <div className="px-2 py-4 text-xs opacity-50">No matching playlists found.</div>
            ) : (
              results.map((pl) => (
                <Link
                  key={pl.id}
                  href={`/p/${pl.slug}`}
                  onClick={onClose}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-white/[0.06] text-sm"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Disc3 className="h-4 w-4 text-violet-400 shrink-0" />
                    <span className="truncate">{pl.title}</span>
                  </span>
                  <span className="text-[11px] uppercase opacity-50 shrink-0 ml-2">
                    {pl.categorySlug}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
