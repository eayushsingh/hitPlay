import Link from "next/link";
import { Check } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { getPublicDiscoverData } from "@/lib/db/repository";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { HomeShowcase } from "@/components/landing/home-showcase";
import { Badge, Button, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const user = await getCurrentUser();
  const db = readDb();
  const discover = getPublicDiscoverData();
  const pricing = db.adminSettings.pricing;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        isAuthenticated={Boolean(user)}
        isAdmin={user?.role === "admin" || user?.role === "moderator"}
      />

      <main className="flex-1">
        <HomeShowcase
          playlists={discover.playlists}
          categories={discover.categories}
          isAuthenticated={Boolean(user)}
        />

        {/* Curated Collections */}
        <section className="py-12 px-4 sm:px-8 max-w-[1440px] mx-auto">
          <div className="flex items-end justify-between mb-6 gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Curated Ride Collections
              </h2>
              <p className="opacity-65 text-xs sm:text-sm mt-1">
                Ready-to-open collections from the HITRIDE community.
              </p>
            </div>
            <Link href="/discover" className="text-xs text-violet-400 hover:underline">
              Browse all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {discover.collections.slice(0, 3).map((col) => (
              <Card key={col.id} className="space-y-3">
                <div
                  className={`h-24 rounded-xl bg-gradient-to-br ${col.coverGradient} p-4 flex items-end justify-between text-white`}
                >
                  <span className="font-bold text-lg">{col.name}</span>
                  <span className="text-xs bg-black/35 px-2.5 py-1 rounded-full">
                    {col.playlistIds.length} playlists
                  </span>
                </div>
                <p className="text-xs opacity-75">{col.description}</p>
                {col.creator && (
                  <Link
                    href={`/@${col.creator.username}`}
                    className="text-xs text-violet-400 hover:underline inline-block"
                  >
                    Curated by @{col.creator.username}
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-14 px-4 sm:px-8 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Simple, Honest Pricing
            </h2>
            <p className="opacity-70 mt-2 text-sm">
              Start free forever. Upgrade only if you want unlimited collections and creator tools.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <h3 className="text-lg font-bold">FREE</h3>
                <div className="text-3xl font-bold">₹0</div>
                <ul className="space-y-2 text-sm pt-2">
                  {[
                    `Save up to ${pricing.freePlaylistLimit} playlists`,
                    "Bottom → Top YouTube sync",
                    "Car Mode & public @username",
                    "Shareable links & QR codes",
                  ].map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/register">
                <Button variant="secondary" className="w-full">
                  Get Started Free
                </Button>
              </Link>
            </Card>

            <Card className="flex flex-col justify-between space-y-6 border-violet-500/50">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">HITRIDE PLUS</h3>
                  <Badge>Popular</Badge>
                </div>
                <div className="text-3xl font-bold">
                  ₹{pricing.plusMonthlyInr}
                  <span className="text-sm font-normal opacity-70">/mo</span>
                </div>
                <p className="text-xs opacity-70">Or ₹{pricing.plusYearlyInr}/year</p>
                <ul className="space-y-2 text-sm pt-2">
                  {[
                    "Higher playlist limits",
                    "Unlimited smart collections",
                    "Custom profile themes",
                    "Advanced sorting & collaboration",
                  ].map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-violet-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/pricing">
                <Button className="w-full">Choose Plus</Button>
              </Link>
            </Card>

            <Card className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <h3 className="text-lg font-bold">HITRIDE PRO</h3>
                <div className="text-3xl font-bold">
                  ₹{pricing.proMonthlyInr}
                  <span className="text-sm font-normal opacity-70">/mo</span>
                </div>
                <p className="text-xs opacity-70">Or ₹{pricing.proYearlyInr}/year</p>
                <ul className="space-y-2 text-sm pt-2">
                  {[
                    "Creator profile branding",
                    "Collection & share analytics",
                    "Enhanced collaboration controls",
                    "Priority support",
                  ].map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-blue-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/pricing">
                <Button variant="outline" className="w-full">
                  Choose Pro
                </Button>
              </Link>
            </Card>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-12 px-4 sm:px-8 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Why does HITRIDE play playlists Bottom → Top?",
                a: "YouTube adds every newly saved song to the bottom of your playlist. HITRIDE syncs your playlist and puts your newest saves at #1 so you hear them first.",
              },
              {
                q: "Does HITRIDE download or rehost YouTube music?",
                a: "No. HITRIDE organizes links to official music platforms and opens them via supported external links or permitted embeds.",
              },
              {
                q: "How does Car Mode work safely?",
                a: "Car Mode provides large, high-contrast buttons to pick your drive playlist before starting your journey or via hands-free controls.",
              },
            ].map((faq) => (
              <Card key={faq.q} className="space-y-1.5">
                <h3 className="font-semibold text-sm sm:text-base">{faq.q}</h3>
                <p className="text-sm opacity-75">{faq.a}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
