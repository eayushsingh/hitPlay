"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Disc3, UserPlus } from "lucide-react";
import { Button, Card, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    displayName: "",
    username: "",
    email: "",
    password: "",
    referralCode: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }
      toast("Account created! Welcome to HITRIDE.", "success");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md space-y-6 p-7">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl">
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white">
              <Disc3 className="h-5 w-5" />
            </span>
            HITRIDE
          </Link>
          <h1 className="text-2xl font-bold">Create your free account</h1>
          <p className="text-sm opacity-70">All your favorite playlists. One tap away.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}
          <div className="space-y-1">
            <label htmlFor="displayName" className="text-xs font-medium opacity-80">
              Display Name
            </label>
            <Input
              id="displayName"
              required
              placeholder="Aarav Mehta"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="username" className="text-xs font-medium opacity-80">
              Username (for hitride.com/@username)
            </label>
            <Input
              id="username"
              required
              placeholder="aarav_rides"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="email" className="text-xs font-medium opacity-80">
              Email
            </label>
            <Input
              id="email"
              type="email"
              required
              placeholder="aarav@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="password" className="text-xs font-medium opacity-80">
              Password (min 8 characters)
            </label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="referralCode" className="text-xs font-medium opacity-80">
              Referral Code (optional)
            </label>
            <Input
              id="referralCode"
              placeholder="HITESH2026"
              value={form.referralCode}
              onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            <UserPlus className="h-4 w-4" />
            {loading ? "Creating account..." : "Get Started Free"}
          </Button>
        </form>

        <p className="text-center text-xs opacity-75">
          Already have an account?{" "}
          <Link href="/login" className="text-violet-400 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}
