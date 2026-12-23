import { NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/provider";

export async function POST(req: Request) {
  const signature = req.headers.get("x-razorpay-signature") || "";
  const rawBody = await req.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  // Verified Razorpay webhook payload can be processed here
  return NextResponse.json({ received: true });
}
