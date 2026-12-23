import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { toPublicProfile } from "@/lib/db/repository";
import { ProfileSettingsClient } from "@/components/dashboard/profile-settings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const db = readDb();
  const referralCount = db.referrals.filter((r) => r.referrerId === user.id).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Account Settings</h1>
        <p className="text-sm opacity-70">
          Manage your account, privacy, referrals, and subscription.
        </p>
      </div>
      <ProfileSettingsClient
        user={toPublicProfile(user)}
        referralCount={referralCount}
        showDangerZone
      />
    </div>
  );
}
