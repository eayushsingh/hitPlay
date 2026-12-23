import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { trackEvent } from "@/lib/analytics/tracker";
import { readDb, updateDb } from "@/lib/db/local-store";
import {
  createCheckoutOrder,
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
} from "@/lib/payments/provider";
import { checkoutSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to subscribe." }, { status: 401 });
  }

  try {
    const body = await req.json();

    // Step 2: Verify Razorpay payment or confirm Demo Mode activation
    if (body.action === "verify") {
      const { orderId, paymentId, signature, tier, billingCycle, mode } = body as {
        orderId: string;
        paymentId?: string;
        signature?: string;
        tier: "plus" | "pro";
        billingCycle: "monthly" | "yearly";
        mode: "razorpay" | "demo";
      };

      if (mode === "razorpay") {
        if (!isRazorpayConfigured()) {
          return NextResponse.json({ error: "Razorpay not configured" }, { status: 400 });
        }
        if (!paymentId || !signature) {
          return NextResponse.json({ error: "Missing payment signature" }, { status: 400 });
        }
        const valid = verifyRazorpayPaymentSignature({ orderId, paymentId, signature });
        if (!valid) {
          return NextResponse.json(
            { error: "Payment signature verification failed" },
            { status: 400 }
          );
        }
      }

      const now = new Date().toISOString();
      const periodEnd = new Date(
        Date.now() + (billingCycle === "yearly" ? 365 : 30) * 86400_000
      ).toISOString();

      updateDb((db) => {
        const pricing = db.adminSettings.pricing;
        const amountInr =
          tier === "plus"
            ? billingCycle === "yearly"
              ? pricing.plusYearlyInr
              : pricing.plusMonthlyInr
            : billingCycle === "yearly"
              ? pricing.proYearlyInr
              : pricing.proMonthlyInr;

        const targetUser = db.users.find((u) => u.id === user.id);
        if (targetUser) {
          targetUser.tier = tier;
          targetUser.updatedAt = now;
        }

        const subId = `sub-${crypto.randomUUID().slice(0, 8)}`;
        db.subscriptions.unshift({
          id: subId,
          userId: user.id,
          tier,
          billingCycle,
          status: "active",
          provider: mode,
          providerSubscriptionId: orderId,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          cancelAtPeriodEnd: false,
          createdAt: now,
          updatedAt: now,
        });

        db.payments.unshift({
          id: `pay-${crypto.randomUUID().slice(0, 8)}`,
          userId: user.id,
          subscriptionId: subId,
          provider: mode,
          providerOrderId: orderId,
          providerPaymentId: paymentId || `demo_pay_${Date.now()}`,
          amountInr,
          currency: "INR",
          status: "captured",
          createdAt: now,
        });
      });

      trackEvent("subscription_started", user.id, { tier, billingCycle, mode });
      return NextResponse.json({ ok: true, tier, mode });
    }

    if (body.action === "cancel") {
      updateDb((db) => {
        const sub = db.subscriptions.find(
          (s) => s.userId === user.id && s.status === "active"
        );
        if (sub) {
          sub.cancelAtPeriodEnd = true;
          sub.status = "cancelled";
          sub.updatedAt = new Date().toISOString();
        }
        const u = db.users.find((x) => x.id === user.id);
        if (u) {
          u.tier = "free";
          u.updatedAt = new Date().toISOString();
        }
      });
      trackEvent("subscription_cancelled", user.id);
      return NextResponse.json({ ok: true });
    }

    // Step 1: Create checkout order
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid plan selection" },
        { status: 400 }
      );
    }

    const db = readDb();
    const pricing = db.adminSettings.pricing;
    const amountInr =
      parsed.data.tier === "plus"
        ? parsed.data.billingCycle === "yearly"
          ? pricing.plusYearlyInr
          : pricing.plusMonthlyInr
        : parsed.data.billingCycle === "yearly"
          ? pricing.proYearlyInr
          : pricing.proMonthlyInr;

    const order = await createCheckoutOrder({
      tier: parsed.data.tier,
      billingCycle: parsed.data.billingCycle,
      amountInr,
    });

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
