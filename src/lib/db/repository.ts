import crypto from "crypto";
import { readDb, updateDb } from "@/lib/db/local-store";
import { parseYouTubePlaylistUrl } from "@/lib/platforms/youtube";
import { pickGradient, slugify } from "@/lib/utils";
import type {
  Collection,
  Playlist,
  PlaylistSortOption,
  PlaylistTrack,
  PublicProfile,
  UserProfile,
} from "@/types/domain";

export function toPublicProfile(user: UserProfile): PublicProfile {
  const { passwordHash: _pw, email: _email, ...rest } = user;
  void _pw;
  void _email;
  return rest;
}

export function sortPlaylists(
  items: Playlist[],
  sortBy: PlaylistSortOption,
  favoriteIds: Set<string>
): Playlist[] {
  const copy = [...items];
  switch (sortBy) {
    case "oldest":
      return copy.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    case "az":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "za":
      return copy.sort((a, b) => b.title.localeCompare(a.title));
    case "favorites":
      return copy.sort((a, b) => {
        const aFav = favoriteIds.has(a.id) ? 1 : 0;
        const bFav = favoriteIds.has(b.id) ? 1 : 0;
        if (bFav !== aFav) return bFav - aFav;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    case "recent_opened":
      return copy.sort((a, b) => {
        const aTime = a.lastOpenedAt ? new Date(a.lastOpenedAt).getTime() : 0;
        const bTime = b.lastOpenedAt ? new Date(b.lastOpenedAt).getTime() : 0;
        if (bTime !== aTime) return bTime - aTime;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    case "newest":
    default:
      return copy.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }
}

export function getUserPlaylists(
  userId: string,
  options?: {
    search?: string;
    category?: string;
    sort?: PlaylistSortOption;
  }
): { playlists: Playlist[]; favoriteIds: string[] } {
  const db = readDb();
  const favSet = new Set(
    db.favorites.filter((f) => f.userId === userId).map((f) => f.playlistId)
  );
  let items = db.playlists.filter((p) => p.userId === userId);

  if (options?.category && options.category !== "all") {
    items = items.filter((p) => p.categorySlug === options.category);
  }

  if (options?.search) {
    const q = options.search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  const sorted = sortPlaylists(items, options?.sort || "newest", favSet);
  return { playlists: sorted, favoriteIds: Array.from(favSet) };
}

export function createPlaylistForUser(
  user: UserProfile,
  input: {
    externalUrl: string;
    title: string;
    description?: string;
    categorySlug: string;
    coverGradient?: string;
    coverUrl?: string;
    tags?: string[];
    isPublic?: boolean;
    collectionIds?: string[];
    tracks?: PlaylistTrack[];
  }
): { playlist?: Playlist; error?: string } {
  const parsed = parseYouTubePlaylistUrl(input.externalUrl);
  if (!parsed.valid) {
    return { error: parsed.error || "Invalid playlist URL" };
  }

  return updateDb((db) => {
    const existingCount = db.playlists.filter((p) => p.userId === user.id).length;
    const freeLimit = db.adminSettings.pricing.freePlaylistLimit || 50;
    if (user.tier === "free" && existingCount >= freeLimit) {
      return {
        error: `Free tier supports up to ${freeLimit} playlists. Upgrade to HITRIDE Plus for higher limits.`,
      };
    }

    const now = new Date().toISOString();
    const baseSlug = slugify(input.title) || "playlist";
    const uniqueSuffix = crypto.randomBytes(3).toString("hex");
    const playlist: Playlist = {
      id: `pl-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      slug: `${baseSlug}-${uniqueSuffix}`,
      platform: parsed.platform,
      externalId: parsed.playlistId,
      externalUrl: parsed.normalizedUrl,
      title: input.title.trim(),
      description: (input.description || "").trim(),
      categorySlug: input.categorySlug,
      tags: (input.tags || []).map((t) => t.trim().toLowerCase()).filter(Boolean),
      coverUrl: input.coverUrl || undefined,
      coverGradient: input.coverGradient || pickGradient(input.title),
      isPublic: input.isPublic ?? true,
      isFeatured: false,
      sortPosition: 0,
      openCount: 0,
      shareCount: 0,
      trackOrder: "bottom_to_top",
      tracks: input.tracks || [],
      lastSyncedAt: input.tracks?.length ? now : undefined,
      createdAt: now,
      updatedAt: now,
    };

    // Newly added playlists appear at top by default
    db.playlists.unshift(playlist);

    if (input.collectionIds?.length) {
      for (const colId of input.collectionIds) {
        const col = db.collections.find(
          (c) =>
            c.id === colId &&
            (c.userId === user.id || c.collaboratorIds.includes(user.id))
        );
        if (col && !col.playlistIds.includes(playlist.id)) {
          col.playlistIds.unshift(playlist.id);
          col.updatedAt = now;
        }
      }
    }

    return { playlist };
  });
}

export function getPublicDiscoverData(options?: {
  search?: string;
  category?: string;
}) {
  const db = readDb();
  let playlists = db.playlists.filter((p) => p.isPublic);

  if (options?.category && options.category !== "all" && options.category !== "trending") {
    playlists = playlists.filter((p) => p.categorySlug === options.category);
  }

  if (options?.search) {
    const q = options.search.trim().toLowerCase();
    playlists = playlists.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  if (options?.category === "trending") {
    playlists = [...playlists].sort((a, b) => b.openCount + b.shareCount - (a.openCount + a.shareCount));
  } else {
    playlists = [...playlists].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const creatorsById = new Map(
    db.users
      .filter((u) => u.isPublic && !u.isSuspended)
      .map((u) => [u.id, toPublicProfile(u)])
  );

  const publicCollections = db.collections
    .filter((c) => c.isPublic)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const popularCreators = db.users
    .filter((u) => u.isPublic && !u.isSuspended && u.role !== "admin")
    .map((u) => ({
      profile: toPublicProfile(u),
      playlistCount: db.playlists.filter((p) => p.userId === u.id && p.isPublic).length,
      followerCount: db.follows.filter((f) => f.followingId === u.id).length,
    }))
    .sort((a, b) => b.followerCount + b.playlistCount - (a.followerCount + a.playlistCount));

  return {
    playlists: playlists.map((p) => ({
      ...p,
      creator: creatorsById.get(p.userId) || null,
    })),
    collections: publicCollections.map((c) => ({
      ...c,
      creator: creatorsById.get(c.userId) || null,
    })),
    categories: db.categories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    popularCreators,
  };
}

export function getUserCollections(userId: string): Collection[] {
  const db = readDb();
  return db.collections
    .filter((c) => c.userId === userId)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function getSharedWithUserCollections(userId: string): Collection[] {
  const db = readDb();
  return db.collections.filter(
    (c) => c.userId !== userId && c.collaboratorIds.includes(userId)
  );
}
