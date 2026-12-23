"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Disc3, LogIn } from "lucide-react";
import { Button, Card, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      toast("Welcome back to HITRIDE!", "success");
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
          <h1 className="text-2xl font-bold">Sign in to your account</h1>
          <p className="text-sm opacity-70">Your playlists, ready to ride.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-medium opacity-80">
              Email
            </label>
            <Input
              id="email"
              type="email"
              required
              placeholder="hitesh@hitride.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-xs font-medium opacity-80">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs text-violet-400 hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="elevated-surface rounded-xl p-3 text-xs space-y-1">
          <div className="font-semibold text-violet-400">Local Demo Credentials</div>
          <div className="opacity-80">
            User: <code>hitesh@hitride.com</code> / <code>Hitride@2026</code>
          </div>
          <div className="opacity-80">
            Admin: <code>admin@hitride.com</code> / <code>Admin@2026</code>
          </div>
        </div>

        <p className="text-center text-xs opacity-75">
          New to HITRIDE?{" "}
          <Link href="/register" className="text-violet-400 font-medium hover:underline">
            Create a free account
          </Link>
        </p>
      </Card>
    </main>
  );
}
