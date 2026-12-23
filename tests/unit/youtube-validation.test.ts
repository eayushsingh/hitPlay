import { describe, expect, it } from "vitest";
import { parseYouTubePlaylistUrl } from "@/lib/platforms/youtube";

describe("parseYouTubePlaylistUrl", () => {
  it("accepts standard youtube.com playlist URLs", () => {
    const res = parseYouTubePlaylistUrl(
      "https://www.youtube.com/playlist?list=PL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i"
    );
    expect(res.valid).toBe(true);
    expect(res.playlistId).toBe("PL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i");
    expect(res.normalizedUrl).toBe(
      "https://www.youtube.com/playlist?list=PL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i"
    );
    expect(res.embedUrl).toContain("youtube-nocookie.com/embed/videoseries");
  });

  it("accepts music.youtube.com playlist URLs", () => {
    const res = parseYouTubePlaylistUrl(
      "https://music.youtube.com/playlist?list=PLMC9KNkIncKtPzgY-5rmhvj7fax8fdxoj"
    );
    expect(res.valid).toBe(true);
    expect(res.normalizedUrl).toBe(
      "https://music.youtube.com/playlist?list=PLMC9KNkIncKtPzgY-5rmhvj7fax8fdxoj"
    );
  });

  it("rejects single video URLs without a list parameter", () => {
    const res = parseYouTubePlaylistUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(res.valid).toBe(false);
    expect(res.error).toContain("playlist ID");
  });

  it("rejects unsupported domains like Spotify", () => {
    const res = parseYouTubePlaylistUrl(
      "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M"
    );
    expect(res.valid).toBe(false);
    expect(res.error).toContain("YouTube");
  });

  it("rejects malformed URLs", () => {
    const res = parseYouTubePlaylistUrl("not-a-url");
    expect(res.valid).toBe(false);
  });
});
