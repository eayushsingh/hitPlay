import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb, updateDb } from "@/lib/db/local-store";
import { toPublicProfile } from "@/lib/db/repository";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "moderator")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = readDb();
  const totalRevenueInr = db.payments
    .filter((p) => p.status === "captured")
    .reduce((acc, p) => acc + p.amountInr, 0);

  return NextResponse.json({
    stats: {
      totalUsers: db.users.length,
      totalPlaylists: db.playlists.length,
      publicCollections: db.collections.filter((c) => c.isPublic).length,
      activeSubscriptions: db.subscriptions.filter((s) => s.status === "active").length,
      totalRevenueInr,
      openReports: db.reports.filter((r) => r.status === "open").length,
    },
    users: db.users.map(toPublicProfile),
    reports: db.reports,
    categories: db.categories,
    settings: db.adminSettings,
    playlists: db.playlists.slice(0, 50),
  });
}

export async function PATCH(req: Request) {
  const admin = await getCurrentUser();
  if (!admin || (admin.role !== "admin" && admin.role !== "moderator")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      action:
        | "update_report"
        | "toggle_suspend_user"
        | "toggle_featured_playlist"
        | "update_settings";
      reportId?: string;
      status?: "open" | "reviewing" | "resolved" | "dismissed";
      userId?: string;
      playlistId?: string;
      settings?: Partial<{
        pricing: {
          plusMonthlyInr: number;
          plusYearlyInr: number;
          proMonthlyInr: number;
          proYearlyInr: number;
          freePlaylistLimit: number;
        };
        referrals: {
          enabled: boolean;
          rewardDays: number;
          maxRewardsPerUser: number;
        };
        ads: {
          sponsorshipsEnabled: boolean;
          disclosureText: string;
        };
      }>;
    };

    const result = updateDb((db) => {
      if (body.action === "update_report" && body.reportId && body.status) {
        const rep = db.reports.find((r) => r.id === body.reportId);
        if (!rep) return { error: "Report not found" };
        rep.status = body.status;
        rep.reviewedBy = admin.id;
        rep.updatedAt = new Date().toISOString();
        return { ok: true };
      }

      if (body.action === "toggle_suspend_user" && body.userId) {
        const u = db.users.find((x) => x.id === body.userId);
        if (!u || u.role === "admin") return { error: "Cannot modify user" };
        u.isSuspended = !u.isSuspended;
        u.updatedAt = new Date().toISOString();
        return { ok: true, isSuspended: u.isSuspended };
      }

      if (body.action === "toggle_featured_playlist" && body.playlistId) {
        const pl = db.playlists.find((p) => p.id === body.playlistId);
        if (!pl) return { error: "Playlist not found" };
        pl.isFeatured = !pl.isFeatured;
        pl.updatedAt = new Date().toISOString();
        return { ok: true, isFeatured: pl.isFeatured };
      }

      if (body.action === "update_settings" && body.settings) {
        if (body.settings.pricing) {
          db.adminSettings.pricing = body.settings.pricing;
        }
        if (body.settings.referrals) {
          db.adminSettings.referrals = body.settings.referrals;
        }
        if (body.settings.ads) {
          db.adminSettings.ads = body.settings.ads;
        }
        return { ok: true, settings: db.adminSettings };
      }

      return { error: "Invalid admin action" };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Admin update failed" }, { status: 500 });
  }
}
