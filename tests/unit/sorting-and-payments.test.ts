import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session";
import { sortPlaylists } from "@/lib/db/repository";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/provider";
import type { Playlist } from "@/types/domain";

const samplePlaylists: Playlist[] = [
  {
    id: "1",
    userId: "u1",
    slug: "beta",
    platform: "youtube",
    externalId: "PL1111111111",
    externalUrl: "https://www.youtube.com/playlist?list=PL1111111111",
    title: "Beta Mix",
    description: "",
    categorySlug: "chill",
    tags: [],
    coverGradient: "from-violet-600 to-blue-600",
    isPublic: true,
    isFeatured: false,
    sortPosition: 0,
    openCount: 1,
    shareCount: 0,
    lastOpenedAt: "2026-01-01T10:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    userId: "u1",
    slug: "alpha",
    platform: "youtube",
    externalId: "PL2222222222",
    externalUrl: "https://www.youtube.com/playlist?list=PL2222222222",
    title: "Alpha Drive",
    description: "",
    categorySlug: "road-trip",
    tags: [],
    coverGradient: "from-violet-600 to-blue-600",
    isPublic: true,
    isFeatured: false,
    sortPosition: 1,
    openCount: 5,
    shareCount: 1,
    lastOpenedAt: "2026-01-03T10:00:00.000Z",
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("sortPlaylists", () => {
  it("sorts newest first by default", () => {
    const res = sortPlaylists(samplePlaylists, "newest", new Set());
    expect(res.map((p) => p.id)).toEqual(["2", "1"]);
  });

  it("sorts oldest first", () => {
    const res = sortPlaylists(samplePlaylists, "oldest", new Set());
    expect(res.map((p) => p.id)).toEqual(["1", "2"]);
  });

  it("sorts A-Z and Z-A", () => {
    expect(sortPlaylists(samplePlaylists, "az", new Set()).map((p) => p.id)).toEqual([
      "2",
      "1",
    ]);
    expect(sortPlaylists(samplePlaylists, "za", new Set()).map((p) => p.id)).toEqual([
      "1",
      "2",
    ]);
  });

  it("sorts favorites first", () => {
    const res = sortPlaylists(samplePlaylists, "favorites", new Set(["1"]));
    expect(res[0].id).toBe("1");
  });

  it("sorts recently opened first", () => {
    const res = sortPlaylists(samplePlaylists, "recent_opened", new Set());
    expect(res[0].id).toBe("2");
  });
});

describe("auth & security helpers", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("MySecurePass123!");
    expect(verifyPassword("MySecurePass123!", hash)).toBe(true);
    expect(verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("signs and verifies HMAC session tokens", () => {
    const token = signSessionToken("user-123", "user");
    const payload = verifySessionToken(token);
    expect(payload?.userId).toBe("user-123");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it("verifies Razorpay webhook HMAC signatures", () => {
    process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret";
    const body = JSON.stringify({ event: "subscription.charged" });
    const sig = crypto
      .createHmac("sha256", "test_webhook_secret")
      .update(body)
      .digest("hex");
    expect(verifyRazorpayWebhookSignature(body, sig)).toBe(true);
    expect(verifyRazorpayWebhookSignature(body, "invalid")).toBe(false);
  });
});
