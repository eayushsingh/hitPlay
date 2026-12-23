"use client";

import React, { useMemo, useState } from "react";
import { ListMusic, Plus, Search } from "lucide-react";
import {
  Button,
  EmptyState,
  Input,
  Select,
} from "@/components/ui/primitives";
import { PlaylistCard } from "@/components/dashboard/playlist-card";
import { PlaylistModal } from "@/components/dashboard/playlist-modal";
import { useToast } from "@/components/providers/toast-provider";
import type { Category, Collection, Playlist, PlaylistSortOption } from "@/types/domain";

export function PlaylistsManager({
  initialPlaylists,
  initialFavoriteIds,
  categories,
  collections,
}: {
  initialPlaylists: Playlist[];
  initialFavoriteIds: string[];
  categories: Category[];
  collections: Collection[];
}) {
  const { toast } = useToast();
  const [playlists, setPlaylists] = useState<Playlist[]>(initialPlaylists);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    new Set(initialFavoriteIds)
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<PlaylistSortOption>("newest");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Playlist | null>(null);

  const reloadPlaylists = async () => {
    const res = await fetch("/api/playlists");
    if (res.ok) {
      const data = await res.json();
      setPlaylists(data.playlists);
      setFavoriteIds(new Set(data.favoriteIds));
    }
  };

  const filtered = useMemo(() => {
    let list = [...playlists];
    if (category !== "all") {
      list = list.filter((p) => p.categorySlug === category);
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

    switch (sort) {
      case "oldest":
        list.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
      case "az":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "za":
        list.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "favorites":
        list.sort((a, b) => {
          const aF = favoriteIds.has(a.id) ? 1 : 0;
          const bF = favoriteIds.has(b.id) ? 1 : 0;
          if (bF !== aF) return bF - aF;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
        break;
      case "recent_opened":
        list.sort((a, b) => {
          const aT = a.lastOpenedAt ? new Date(a.lastOpenedAt).getTime() : 0;
          const bT = b.lastOpenedAt ? new Date(b.lastOpenedAt).getTime() : 0;
          return bT - aT;
        });
        break;
      case "newest":
      default:
        list.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
    return list;
  }, [playlists, category, search, sort, favoriteIds]);

  const handleToggleFavorite = async (playlistId: string) => {
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playlistId }),
    });
    if (res.ok) {
      const data = await res.json();
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (data.isFavorite) next.add(playlistId);
        else next.delete(playlistId);
        return next;
      });
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/playlists/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
      toast("Playlist deleted.", "info");
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= playlists.length) return;
    const copy = [...playlists];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setPlaylists(copy);
    await fetch("/api/playlists/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: copy.map((p) => p.id) }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Playlists</h1>
          <p className="text-sm opacity-70">
            {playlists.length} saved playlists · Newly added appear at the top
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Playlist
        </Button>
      </div>

      {/* Filters & Sorting */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3.5 top-3 opacity-50" />
          <Input
            placeholder="Search playlists or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Sort playlists"
          value={sort}
          onChange={(e) => setSort(e.target.value as PlaylistSortOption)}
        >
          <option value="newest">Recently Added</option>
          <option value="oldest">Oldest Added</option>
          <option value="az">A–Z</option>
          <option value="za">Z–A</option>
          <option value="favorites">Favorites First</option>
          <option value="recent_opened">Recently Opened</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ListMusic className="h-6 w-6" />}
          title="No playlists match your filters"
          description="Add a YouTube playlist URL or clear your search/category filter."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Your First Playlist
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((pl, idx) => (
            <PlaylistCard
              key={pl.id}
              playlist={pl}
              isFavorite={favoriteIds.has(pl.id)}
              onToggleFavorite={handleToggleFavorite}
              onEdit={(item) => {
                setEditing(item);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
              onMoveUp={idx > 0 ? () => handleMove(idx, -1) : undefined}
              onMoveDown={
                idx < filtered.length - 1 ? () => handleMove(idx, 1) : undefined
              }
            />
          ))}
        </div>
      )}

      <PlaylistModal
        key={`${editing?.id || "new"}-${modalOpen ? "open" : "closed"}`}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        collections={collections}
        editingPlaylist={editing}
        onSaved={reloadPlaylists}
      />
    </div>
  );
}
