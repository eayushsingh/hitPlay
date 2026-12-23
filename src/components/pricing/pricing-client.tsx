"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import type { MembershipTier } from "@/types/domain";

export function PricingClient({
  pricing,
  currentTier,
  isAuthenticated,
  razorpayConfigured,
}: {
  pricing: {
    plusMonthlyInr: number;
    plusYearlyInr: number;
    proMonthlyInr: number;
    proYearlyInr: number;
    freePlaylistLimit: number;
  };
  currentTier?: MembershipTier;
  isAuthenticated: boolean;
  razorpayConfigured: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [cycle, setCycle] = useState<"monthly" | "yearly">("monthly");
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const handleSubscribe = async (tier: "plus" | "pro") => {
    if (!isAuthenticated) {
      router.push("/register");
      return;
    }

    setLoadingTier(tier);
    try {
      const orderRes = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, billingCycle: cycle }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        toast(orderData.error || "Checkout failed", "error");
        return;
      }

      const order = orderData.order;
      if (order.mode === "demo") {
        const verifyRes = await fetch("/api/payments/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "verify",
            mode: "demo",
            orderId: order.orderId,
            tier,
            billingCycle: cycle,
          }),
        });
        if (verifyRes.ok) {
          toast(
            `Demo Mode: Activated HITRIDE ${tier.toUpperCase()} (${cycle})!`,
            "success"
          );
          router.refresh();
        }
      } else {
        toast(
          "Razorpay order created. Complete payment in Razorpay Checkout.",
          "info"
        );
      }
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-10">
      <div className="text-center space-y-4">
        <Badge className="mx-auto">
          <Sparkles className="h-3.5 w-3.5 mr-1" />
          Transparent INR Pricing
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-bold">
          Upgrade Your Ride Experience
        </h1>
        <p className="text-sm sm:text-base opacity-75 max-w-xl mx-auto">
          Core playlist organization is free forever. Upgrade for unlimited smart
          collections, creator branding, and analytics.
        </p>

        {!razorpayConfigured && (
          <div className="max-w-xl mx-auto rounded-xl bg-amber-500/15 border border-amber-500/30 px-4 py-2.5 text-xs text-amber-200">
            <strong>Demo Mode Notice:</strong> Razorpay credentials are not
            configured in this environment. Upgrades run in clearly labelled
            local Demo Mode.
          </div>
        )}

        <div className="inline-flex items-center gap-1 p-1 rounded-xl elevated-surface">
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              cycle === "monthly" ? "bg-violet-600 text-white" : "opacity-70"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle("yearly")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              cycle === "yearly" ? "bg-violet-600 text-white" : "opacity-70"
            }`}
          >
            Yearly (Save 25%+)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-bold">FREE</h2>
            <div className="text-3xl font-bold">₹0</div>
            <ul className="space-y-2 text-sm pt-2">
              {[
                `Up to ${pricing.freePlaylistLimit} playlists`,
                "Basic collections & Car Mode",
                "Public @username profile",
                "QR code & WhatsApp sharing",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link href={isAuthenticated ? "/dashboard" : "/register"}>
            <Button variant="secondary" className="w-full">
              {currentTier === "free" ? "Current Plan" : "Start Free"}
            </Button>
          </Link>
        </Card>

        <Card className="flex flex-col justify-between space-y-6 border-violet-500/50">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">HITRIDE PLUS</h2>
              <Badge>Popular</Badge>
            </div>
            <div className="text-3xl font-bold">
              ₹{cycle === "monthly" ? pricing.plusMonthlyInr : pricing.plusYearlyInr}
              <span className="text-sm font-normal opacity-70">
                /{cycle === "monthly" ? "mo" : "yr"}
              </span>
            </div>
            <ul className="space-y-2 text-sm pt-2">
              {[
                "Higher playlist limits",
                "Unlimited smart collections",
                "Custom profile themes",
                "Advanced sorting & collaboration",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-violet-400" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button
            onClick={() => handleSubscribe("plus")}
            disabled={loadingTier === "plus" || currentTier === "plus"}
          >
            {currentTier === "plus"
              ? "Active Plan"
              : loadingTier === "plus"
                ? "Processing..."
                : razorpayConfigured
                  ? "Subscribe to Plus"
                  : "Activate Plus (Demo)"}
          </Button>
        </Card>

        <Card className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-bold">HITRIDE PRO</h2>
            <div className="text-3xl font-bold">
              ₹{cycle === "monthly" ? pricing.proMonthlyInr : pricing.proYearlyInr}
              <span className="text-sm font-normal opacity-70">
                /{cycle === "monthly" ? "mo" : "yr"}
              </span>
            </div>
            <ul className="space-y-2 text-sm pt-2">
              {[
                "Creator profile branding",
                "Collection & share analytics",
                "Enhanced collaboration tools",
                "Priority support",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-blue-400" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button
            variant="outline"
            onClick={() => handleSubscribe("pro")}
            disabled={loadingTier === "pro" || currentTier === "pro"}
          >
            {currentTier === "pro"
              ? "Active Plan"
              : loadingTier === "pro"
                ? "Processing..."
                : razorpayConfigured
                  ? "Subscribe to Pro"
                  : "Activate Pro (Demo)"}
          </Button>
        </Card>
      </div>
    </div>
  );
}
