import crypto from "crypto";
import type { MembershipTier } from "@/types/domain";

export interface CheckoutOrder {
  mode: "razorpay" | "demo";
  orderId: string;
  amountInr: number;
  amountPaise: number;
  currency: "INR";
  keyId?: string;
  tier: MembershipTier;
  billingCycle: "monthly" | "yearly";
}

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const payload = `${params.orderId}|${params.paymentId}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(params.signature));
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function createCheckoutOrder(params: {
  tier: Exclude<MembershipTier, "free">;
  billingCycle: "monthly" | "yearly";
  amountInr: number;
}): Promise<CheckoutOrder> {
  const amountPaise = params.amountInr * 100;

  if (!isRazorpayConfigured()) {
    return {
      mode: "demo",
      orderId: `demo_order_${crypto.randomBytes(6).toString("hex")}`,
      amountInr: params.amountInr,
      amountPaise,
      currency: "INR",
      tier: params.tier,
      billingCycle: params.billingCycle,
    };
  }

  const keyId = process.env.RAZORPAY_KEY_ID!;
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: `hitride_${Date.now()}`,
      notes: { tier: params.tier, billingCycle: params.billingCycle },
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to create Razorpay order");
  }

  const order = await res.json();
  return {
    mode: "razorpay",
    orderId: order.id,
    amountInr: params.amountInr,
    amountPaise,
    currency: "INR",
    keyId,
    tier: params.tier,
    billingCycle: params.billingCycle,
  };
}
