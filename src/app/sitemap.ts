import type { MetadataRoute } from "next";
import { readDb } from "@/lib/db/local-store";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const db = readDb();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/discover`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/car-mode`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/pricing`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/guides`, changeFrequency: "weekly", priority: 0.8 },
  ];

  const playlistRoutes: MetadataRoute.Sitemap = db.playlists
    .filter((p) => p.isPublic)
    .map((p) => ({
      url: `${baseUrl}/p/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  const profileRoutes: MetadataRoute.Sitemap = db.users
    .filter((u) => u.isPublic && !u.isSuspended && u.role !== "admin")
    .map((u) => ({
      url: `${baseUrl}/@${u.username}`,
      lastModified: u.updatedAt,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

  const guideRoutes: MetadataRoute.Sitemap = db.guides
    .filter((g) => g.isPublished)
    .map((g) => ({
      url: `${baseUrl}/guides/${g.slug}`,
      lastModified: g.createdAt,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...staticRoutes, ...playlistRoutes, ...profileRoutes, ...guideRoutes];
}
