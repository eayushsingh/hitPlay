"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button, Card, Input } from "@/components/ui/primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message || data.error || "Request submitted.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md space-y-5 p-7">
        <div className="space-y-1">
          <h1 className="text-xl font-bold">Reset your password</h1>
          <p className="text-sm opacity-70">
            Enter your account email to receive reset instructions.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            <Mail className="h-4 w-4" />
            {loading ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>

        {message && (
          <div className="rounded-xl bg-violet-500/15 border border-violet-500/30 p-3 text-xs">
            {message}
          </div>
        )}

        <Link href="/login" className="block text-center text-xs text-violet-400 hover:underline">
          Back to Sign In
        </Link>
      </Card>
    </main>
  );
}
