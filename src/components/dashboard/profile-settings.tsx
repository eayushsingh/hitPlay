"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Save, Trash2 } from "lucide-react";
import { Button, Card, Input, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import type { PublicProfile } from "@/types/domain";

export function ProfileSettingsClient({
  user,
  referralCount,
  showDangerZone = false,
}: {
  user: PublicProfile;
  referralCount: number;
  showDangerZone?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    displayName: user.displayName,
    username: user.username,
    bio: user.bio,
    location: user.location || "",
    isPublic: user.isPublic,
    instagram: user.socialLinks?.instagram || "",
    youtube: user.socialLinks?.youtube || "",
    x: user.socialLinks?.x || "",
    website: user.socialLinks?.website || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: form.displayName,
          username: form.username,
          bio: form.bio,
          location: form.location,
          isPublic: form.isPublic,
          socialLinks: {
            instagram: form.instagram,
            youtube: form.youtube,
            x: form.x,
            website: form.website,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not save profile", "error");
        return;
      }
      toast("Profile updated!", "success");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure you want to permanently delete your HITRIDE account?")) {
      return;
    }
    const res = await fetch("/api/auth/me", { method: "DELETE" });
    if (res.ok) {
      toast("Account deleted.", "info");
      router.push("/");
      router.refresh();
    }
  };

  const copyReferral = async () => {
    const url = `${window.location.origin}/register?ref=${user.referralCode}`;
    await navigator.clipboard.writeText(url);
    toast("Referral invite link copied!", "success");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Profile Details</h2>
            <Link href={`/@${user.username}`} className="text-xs text-violet-400 hover:underline">
              View Public Profile →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-80">Display Name</label>
              <Input
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-80">Username</label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium opacity-80">Bio</label>
            <Textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-80">Location (optional)</label>
              <Input
                placeholder="Bengaluru, India"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium opacity-80">Instagram URL</label>
              <Input
                placeholder="https://instagram.com/..."
                value={form.instagram}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
            />
            Make my profile public at hitride.com/@{form.username}
          </label>

          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </Card>

      {/* Referral Card */}
      <Card className="space-y-3">
        <h2 className="text-base font-semibold">Invite Friends & Earn Rewards</h2>
        <p className="text-xs opacity-75">
          Share your referral code <code className="text-violet-400">{user.referralCode}</code>.
          You have {referralCount} qualified referrals.
        </p>
        <Button type="button" variant="secondary" onClick={copyReferral}>
          <Copy className="h-4 w-4" />
          Copy Invite Link
        </Button>
      </Card>

      {showDangerZone && (
        <Card className="border-rose-500/30 space-y-3">
          <h2 className="text-base font-semibold text-rose-400">Account & Subscription</h2>
          <p className="text-xs opacity-75">
            Current Tier: <strong>{user.tier.toUpperCase()}</strong> ·{" "}
            <Link href="/pricing" className="text-violet-400 hover:underline">
              Manage Plan
            </Link>
          </p>
          <Button type="button" variant="danger" size="sm" onClick={handleDeleteAccount}>
            <Trash2 className="h-4 w-4" />
            Delete Account Permanently
          </Button>
        </Card>
      )}
    </div>
  );
}
