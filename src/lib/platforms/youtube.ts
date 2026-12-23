import type { MusicPlatform, PlaylistTrack } from "@/types/domain";

export interface ParsedPlaylistUrl {
  valid: boolean;
  platform: MusicPlatform;
  playlistId: string;
  normalizedUrl: string;
  embedUrl?: string;
  error?: string;
}

export interface PlatformMetadata {
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  itemCount?: number;
}

export interface MusicPlatformProvider {
  platform: MusicPlatform;
  label: string;
  isConfigured: boolean;
  parseUrl(rawUrl: string): ParsedPlaylistUrl;
  fetchMetadata?(playlistId: string): Promise<PlatformMetadata | null>;
}

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
]);

const YOUTUBE_PLAYLIST_ID_REGEX = /^[A-Za-z0-9_-]{10,64}$/;

export function parseYouTubePlaylistUrl(rawUrl: string): ParsedPlaylistUrl {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      platform: "youtube",
      playlistId: "",
      normalizedUrl: "",
      error: "Please paste a YouTube playlist URL.",
    };
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return {
      valid: false,
      platform: "youtube",
      playlistId: "",
      normalizedUrl: "",
      error: "Invalid URL format. Include https:// (e.g. https://www.youtube.com/playlist?list=...).",
    };
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return {
      valid: false,
      platform: "youtube",
      playlistId: "",
      normalizedUrl: "",
      error: "Only HTTP/HTTPS URLs are supported.",
    };
  }

  const host = url.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) {
    return {
      valid: false,
      platform: "youtube",
      playlistId: "",
      normalizedUrl: "",
      error:
        "Only YouTube and YouTube Music playlist URLs are currently supported. Spotify support is planned via official APIs.",
    };
  }

  const listId = url.searchParams.get("list")?.trim() ?? "";
  if (!listId || !YOUTUBE_PLAYLIST_ID_REGEX.test(listId)) {
    return {
      valid: false,
      platform: "youtube",
      playlistId: "",
      normalizedUrl: "",
      error:
        "No valid YouTube playlist ID (?list=...) found in this URL. Make sure you paste a playlist link, not just a single video.",
    };
  }

  const isMusic = host === "music.youtube.com";
  const normalizedUrl = isMusic
    ? `https://music.youtube.com/playlist?list=${encodeURIComponent(listId)}`
    : `https://www.youtube.com/playlist?list=${encodeURIComponent(listId)}`;

  return {
    valid: true,
    platform: "youtube",
    playlistId: listId,
    normalizedUrl,
    embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
  };
}

export const youtubeProvider: MusicPlatformProvider = {
  platform: "youtube",
  label: "YouTube / YouTube Music",
  isConfigured: Boolean(process.env.YOUTUBE_API_KEY),
  parseUrl: parseYouTubePlaylistUrl,
  async fetchMetadata(playlistId: string): Promise<PlatformMetadata | null> {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) return null;
    try {
      const endpoint = new URL("https://www.googleapis.com/youtube/v3/playlists");
      endpoint.searchParams.set("part", "snippet,contentDetails");
      endpoint.searchParams.set("id", playlistId);
      endpoint.searchParams.set("key", apiKey);

      const res = await fetch(endpoint.toString(), { next: { revalidate: 3600 } });
      if (!res.ok) return null;
      const data = await res.json();
      const item = data?.items?.[0];
      if (!item) return null;
      return {
        title: item.snippet?.title,
        description: item.snippet?.description,
        thumbnailUrl:
          item.snippet?.thumbnails?.high?.url ||
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url,
        itemCount: item.contentDetails?.itemCount,
      };
    } catch {
      return null;
    }
  },
};

export function getPlatformRegistry(): MusicPlatformProvider[] {
  return [
    youtubeProvider,
    {
      platform: "spotify",
      label: "Spotify (Planned — Official API)",
      isConfigured: false,
      parseUrl: () => ({
        valid: false,
        platform: "spotify",
        playlistId: "",
        normalizedUrl: "",
        error: "Spotify integration requires official Spotify API credentials and is coming soon.",
      }),
    },
  ];
}

interface YouTubeApiPlaylistItem {
  snippet?: {
    position?: number;
    title?: string;
    videoOwnerChannelTitle?: string;
    resourceId?: { videoId?: string };
    thumbnails?: {
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

interface YtPlaylistVideoRenderer {
  videoId?: string;
  title?: { runs?: Array<{ text?: string }>; simpleText?: string };
  shortBylineText?: { runs?: Array<{ text?: string }> };
  lengthText?: { simpleText?: string };
}

function extractYtInitialData(html: string): unknown | null {
  const markers = ["var ytInitialData = ", "window[\"ytInitialData\"] = "];
  for (const marker of markers) {
    const startIdx = html.indexOf(marker);
    if (startIdx === -1) continue;
    const jsonStart = html.indexOf("{", startIdx + marker.length);
    if (jsonStart === -1) continue;

    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = jsonStart; i < html.length; i++) {
      const ch = html[i];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === "\"") {
          inString = false;
        }
        continue;
      }
      if (ch === "\"") {
        inString = true;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(html.slice(jsonStart, i + 1));
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

function collectPlaylistPanelRenderers(
  node: unknown,
  out: YtPlaylistVideoRenderer[]
): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) collectPlaylistPanelRenderers(item, out);
    return;
  }
  const obj = node as Record<string, unknown>;
  if (obj.playlistVideoRenderer && typeof obj.playlistVideoRenderer === "object") {
    out.push(obj.playlistVideoRenderer as YtPlaylistVideoRenderer);
    return;
  }
  if (
    obj.playlistPanelVideoRenderer &&
    typeof obj.playlistPanelVideoRenderer === "object"
  ) {
    out.push(obj.playlistPanelVideoRenderer as YtPlaylistVideoRenderer);
    return;
  }
  for (const val of Object.values(obj)) {
    collectPlaylistPanelRenderers(val, out);
  }
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'");
}

async function fetchRssFallback(playlistId: string): Promise<PlaylistTrack[]> {
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return [];
    const xml = await res.text();
    const tracks: PlaylistTrack[] = [];
    for (const match of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
      const block = match[1];
      const videoId = block.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1]?.trim();
      const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
      const rawAuthor = block.match(/<name>([\s\S]*?)<\/name>/)?.[1]?.trim();
      if (!videoId || !rawTitle) continue;
      tracks.push({
        id: `${playlistId}-${videoId}-${tracks.length}`,
        videoId,
        title: decodeXmlEntities(rawTitle),
        channelName: rawAuthor ? decodeXmlEntities(rawAuthor) : undefined,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
        youtubePosition: tracks.length,
        url: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&list=${encodeURIComponent(playlistId)}`,
      });
    }
    return tracks;
  } catch {
    return [];
  }
}

export async function fetchYouTubePlaylistTracks(playlistId: string): Promise<{
  tracks: PlaylistTrack[];
  source: "api" | "public_page" | "none";
  error?: string;
}> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  // 1. Official YouTube Data API v3 when configured (paginates all pages)
  if (apiKey) {
    try {
      const tracks: PlaylistTrack[] = [];
      let pageToken: string | undefined;
      for (let page = 0; page < 50; page++) {
        const endpoint = new URL(
          "https://www.googleapis.com/youtube/v3/playlistItems"
        );
        endpoint.searchParams.set("part", "snippet");
        endpoint.searchParams.set("maxResults", "50");
        endpoint.searchParams.set("playlistId", playlistId);
        endpoint.searchParams.set("key", apiKey);
        if (pageToken) endpoint.searchParams.set("pageToken", pageToken);

        const res = await fetch(endpoint.toString(), { cache: "no-store" });
        if (!res.ok) break;
        const data = (await res.json()) as {
          items?: YouTubeApiPlaylistItem[];
          nextPageToken?: string;
        };
        for (const item of data.items || []) {
          const videoId = item.snippet?.resourceId?.videoId;
          const title = item.snippet?.title;
          if (!videoId || !title || title === "Private video" || title === "Deleted video") {
            continue;
          }
          tracks.push({
            id: `${playlistId}-${videoId}-${tracks.length}`,
            videoId,
            title,
            channelName: item.snippet?.videoOwnerChannelTitle,
            thumbnailUrl:
              item.snippet?.thumbnails?.medium?.url ||
              `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
            youtubePosition: item.snippet?.position ?? tracks.length,
            url: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&list=${encodeURIComponent(playlistId)}`,
          });
        }
        if (!data.nextPageToken) break;
        pageToken = data.nextPageToken;
      }
      if (tracks.length > 0) {
        return { tracks, source: "api" };
      }
    } catch {
      // Fall through to public playlist page
    }
  }

  // 2. Public YouTube RSS + Multi-Window Watch Panel pagination (fetches all videos, no 200 cap)
  const rssTracks = await fetchRssFallback(playlistId);
  let anchorVideoId = rssTracks[0]?.videoId;
  let anchorIndex = 1;

  const seen = new Set<string>();
  const tracks: PlaylistTrack[] = [];

  try {
    for (let round = 0; round < 25; round++) {
      const targetUrl = anchorVideoId
        ? `https://www.youtube.com/watch?v=${encodeURIComponent(anchorVideoId)}&list=${encodeURIComponent(playlistId)}&index=${anchorIndex}`
        : `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;

      const res = await fetch(targetUrl, {
        headers: {
          "Accept-Language": "en-US,en;q=0.9",
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        },
        cache: "no-store",
      });

      if (!res.ok) break;
      const html = await res.text();
      const initialData = extractYtInitialData(html);
      if (!initialData) break;

      const renderers: YtPlaylistVideoRenderer[] = [];
      collectPlaylistPanelRenderers(initialData, renderers);

      let addedThisRound = 0;
      let lastVideoIdInWindow: string | undefined;

      for (const r of renderers) {
        if (!r.videoId) continue;
        lastVideoIdInWindow = r.videoId;
        if (seen.has(r.videoId)) continue;
        const title =
          r.title?.runs?.map((x) => x.text || "").join("") ||
          r.title?.simpleText ||
          "Untitled Video";
        if (title === "[Private video]" || title === "[Deleted video]") continue;

        seen.add(r.videoId);
        const channelName = r.shortBylineText?.runs
          ?.map((x) => x.text || "")
          .join("");
        tracks.push({
          id: `${playlistId}-${r.videoId}-${tracks.length}`,
          videoId: r.videoId,
          title,
          channelName,
          duration: r.lengthText?.simpleText,
          thumbnailUrl: `https://i.ytimg.com/vi/${r.videoId}/mqdefault.jpg`,
          youtubePosition: tracks.length,
          url: `https://www.youtube.com/watch?v=${encodeURIComponent(r.videoId)}&list=${encodeURIComponent(playlistId)}`,
        });
        addedThisRound++;
      }

      if (!anchorVideoId || !lastVideoIdInWindow || addedThisRound === 0) {
        break;
      }
      anchorVideoId = lastVideoIdInWindow;
      anchorIndex = tracks.length;
    }

    if (tracks.length > 0) {
      return { tracks, source: "public_page" };
    }

    if (rssTracks.length > 0) {
      return { tracks: rssTracks, source: "public_page" };
    }

    return {
      tracks: [],
      source: "none",
      error: "Could not fetch videos from YouTube (check if playlist is Public or Unlisted).",
    };
  } catch {
    if (rssTracks.length > 0) {
      return { tracks: rssTracks, source: "public_page" };
    }
    return {
      tracks: [],
      source: "none",
      error: "Network error while syncing playlist tracks.",
    };
  }
}
