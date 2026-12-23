"use client";

import React, { useState } from "react";
import { Shield } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import type { AdminSettings, PublicProfile, Report } from "@/types/domain";

export function AdminDashboardClient({
  stats,
  initialUsers,
  initialReports,
  initialSettings,
}: {
  stats: {
    totalUsers: number;
    totalPlaylists: number;
    publicCollections: number;
    activeSubscriptions: number;
    totalRevenueInr: number;
    openReports: number;
  };
  initialUsers: PublicProfile[];
  initialReports: Report[];
  initialSettings: AdminSettings;
}) {
  const { toast } = useToast();
  const [users, setUsers] = useState(initialUsers);
  const [reports, setReports] = useState(initialReports);
  const [settings, setSettings] = useState(initialSettings);

  const handleToggleSuspend = async (userId: string) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_suspend_user", userId }),
    });
    const data = await res.json();
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, isSuspended: data.isSuspended } : u
        )
      );
      toast("User status updated.", "success");
    }
  };

  const handleReportStatus = async (
    reportId: string,
    status: "resolved" | "dismissed"
  ) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_report", reportId, status }),
    });
    if (res.ok) {
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status } : r))
      );
      toast(`Report marked ${status}.`, "success");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_settings", settings }),
    });
    if (res.ok) {
      toast("Admin configuration saved!", "success");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">HITRIDE Admin Panel</h1>
          <p className="text-xs opacity-70">
            Role-protected operations, moderation, pricing, and referral controls.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Total Users", value: stats.totalUsers },
          { label: "Playlists", value: stats.totalPlaylists },
          { label: "Public Collections", value: stats.publicCollections },
          { label: "Active Subs", value: stats.activeSubscriptions },
          { label: "Revenue (INR)", value: `₹${stats.totalRevenueInr}` },
          { label: "Open Reports", value: stats.openReports },
        ].map((kpi) => (
          <Card key={kpi.label} className="space-y-1 p-4">
            <div className="text-[11px] opacity-70">{kpi.label}</div>
            <div className="text-xl font-bold">{kpi.value}</div>
          </Card>
        ))}
      </div>

      {/* Moderation Reports */}
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Moderation Queue</h2>
        {reports.length === 0 ? (
          <p className="text-xs opacity-70">No reports submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="elevated-surface rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold">
                    {rep.targetType} · {rep.reason}
                  </div>
                  <div className="text-xs opacity-70">{rep.details || "No details"}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{rep.status}</Badge>
                  {rep.status === "open" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleReportStatus(rep.id, "resolved")}
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleReportStatus(rep.id, "dismissed")}
                      >
                        Dismiss
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Pricing & Referral Configuration */}
      <Card>
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <h2 className="text-lg font-semibold">Pricing & Referral Settings</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="text-xs opacity-75">Plus Monthly (₹)</label>
              <Input
                type="number"
                value={settings.pricing.plusMonthlyInr}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      plusMonthlyInr: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs opacity-75">Plus Yearly (₹)</label>
              <Input
                type="number"
                value={settings.pricing.plusYearlyInr}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      plusYearlyInr: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs opacity-75">Pro Monthly (₹)</label>
              <Input
                type="number"
                value={settings.pricing.proMonthlyInr}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      proMonthlyInr: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs opacity-75">Pro Yearly (₹)</label>
              <Input
                type="number"
                value={settings.pricing.proYearlyInr}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      proYearlyInr: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs opacity-75">Free Limit</label>
              <Input
                type="number"
                value={settings.pricing.freePlaylistLimit}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    pricing: {
                      ...settings.pricing,
                      freePlaylistLimit: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
          </div>
          <Button type="submit">Save Configuration</Button>
        </form>
      </Card>

      {/* Users Moderation */}
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Users</h2>
        <div className="space-y-2.5">
          {users.map((u) => (
            <div
              key={u.id}
              className="elevated-surface rounded-xl p-3 flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-sm font-semibold">
                  {u.displayName} (@{u.username})
                </div>
                <div className="text-xs opacity-65">
                  Role: {u.role} · Tier: {u.tier.toUpperCase()}
                </div>
              </div>
              {u.role !== "admin" && (
                <Button
                  size="sm"
                  variant={u.isSuspended ? "secondary" : "danger"}
                  onClick={() => handleToggleSuspend(u.id)}
                >
                  {u.isSuspended ? "Unsuspend" : "Suspend"}
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
