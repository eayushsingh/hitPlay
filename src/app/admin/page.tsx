import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { toPublicProfile } from "@/lib/db/repository";
import { Navbar } from "@/components/shared/navbar";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "moderator")) {
    redirect("/dashboard");
  }

  const db = readDb();
  const totalRevenueInr = db.payments
    .filter((p) => p.status === "captured")
    .reduce((acc, p) => acc + p.amountInr, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar isAuthenticated isAdmin />
      <main className="flex-1">
        <AdminDashboardClient
          stats={{
            totalUsers: db.users.length,
            totalPlaylists: db.playlists.length,
            publicCollections: db.collections.filter((c) => c.isPublic).length,
            activeSubscriptions: db.subscriptions.filter((s) => s.status === "active")
              .length,
            totalRevenueInr,
            openReports: db.reports.filter((r) => r.status === "open").length,
          }}
          initialUsers={db.users.map(toPublicProfile)}
          initialReports={db.reports}
          initialSettings={db.adminSettings}
        />
      </main>
    </div>
  );
}
