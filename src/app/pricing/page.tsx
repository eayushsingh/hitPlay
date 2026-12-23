import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { isRazorpayConfigured } from "@/lib/payments/provider";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { PricingClient } from "@/components/pricing/pricing-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing — Free, HITRIDE Plus & HITRIDE Pro",
  description: "Simple INR pricing for HITRIDE music playlist organization.",
};

export default async function PricingPage() {
  const user = await getCurrentUser();
  const db = readDb();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        isAuthenticated={Boolean(user)}
        isAdmin={user?.role === "admin" || user?.role === "moderator"}
      />
      <main className="flex-1">
        <PricingClient
          pricing={db.adminSettings.pricing}
          currentTier={user?.tier}
          isAuthenticated={Boolean(user)}
          razorpayConfigured={isRazorpayConfigured()}
        />
      </main>
      <Footer />
    </div>
  );
}
