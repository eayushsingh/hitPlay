import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { toPublicProfile } from "@/lib/db/repository";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <DashboardShell user={toPublicProfile(user)}>{children}</DashboardShell>;
}
