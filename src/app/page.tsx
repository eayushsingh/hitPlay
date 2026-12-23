import Link from "next/link";
import {
  ArrowRight,
  Car,
  Check,
  Compass,
  FolderHeart,
  ListMusic,
  Play,
  QrCode,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { getPublicDiscoverData } from "@/lib/db/repository";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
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
        {/* Hero */}
        <section className="relative overflow-hidden py-20 sm:py-28 px-4 sm:px-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%)]" />
          <div className="max-w-5xl mx-auto text-center relative space-y-6">
            <Badge className="mx-auto">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Your Music. Your Ride. Your Vibe.
            </Badge>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight">
              Your Music. Organized.{" "}
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Ready to Ride.
              </span>
            </h1>
            <p className="text-base sm:text-xl opacity-80 max-w-2xl mx-auto leading-relaxed">
              All your favorite playlists. One beautiful place. One tap away.
              Save YouTube playlists, organize smart drive collections, and
              launch them cleanly before every journey.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link href={user ? "/dashboard" : "/register"}>
                <Button size="xl">
                  Get Started Free
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/discover">
                <Button variant="secondary" size="xl">
                  <Compass className="h-5 w-5 text-violet-400" />
                  Explore Playlists
                </Button>
              </Link>
            </div>
            <p className="text-xs opacity-60">
              Free core plan · No YouTube Premium bypasses · Official external links
            </p>
          </div>

          {/* Product Interface Preview */}
          <div className="max-w-6xl mx-auto mt-16">
            <div className="surface-card rounded-3xl p-4 sm:p-6 shadow-2xl border border-violet-500/20">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs opacity-60 font-mono">
                    hitride.com/dashboard
                  </span>
                </div>
                <Link href="/car-mode" className="text-xs text-violet-400 hover:underline flex items-center gap-1">
                  <Car className="h-3.5 w-3.5" />
                  Launch Car Mode
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {discover.playlists.slice(0, 3).map((pl) => (
                  <Link
                    key={pl.id}
                    href={`/p/${pl.slug}`}
                    className="elevated-surface rounded-2xl p-4 hover:border-violet-500/40 transition-all group"
                  >
                    <div
                      className={`h-28 rounded-xl bg-gradient-to-br ${pl.coverGradient} p-4 flex flex-col justify-between mb-3`}
                    >
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-white/85 bg-black/25 w-fit px-2 py-0.5 rounded-full">
                        {pl.categorySlug}
                      </span>
                      <div className="flex items-center justify-between text-white">
                        <ListMusic className="h-5 w-5 opacity-90" />
                        <span className="h-8 w-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Play className="h-4 w-4 fill-white" />
                        </span>
                      </div>
                    </div>
                    <h3 className="font-semibold text-sm truncate">{pl.title}</h3>
                    <p className="text-xs opacity-65 line-clamp-2 mt-1">
                      {pl.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How HITRIDE Works */}
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold">How HITRIDE Works</h2>
            <p className="opacity-75 mt-2 text-sm sm:text-base">
              Stop digging through cluttered browser tabs or scattered YouTube saves.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Paste Any Playlist Link",
                desc: "Drop a YouTube or YouTube Music playlist URL. HITRIDE validates it instantly and lets you customize title, category, cover, and tags.",
              },
              {
                step: "02",
                title: "Group into Smart Collections",
                desc: "Organize playlists into Morning Drive, Night Drive, Highway Vibes, Workout, or Devotional collections.",
              },
              {
                step: "03",
                title: "One-Tap Car Mode & Share",
                desc: "Open playlists with huge, glare-friendly Car Mode buttons before your trip, or share via WhatsApp and QR codes.",
              },
            ].map((item) => (
              <Card key={item.step} className="space-y-3">
                <span className="text-xs font-mono font-bold text-violet-400">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="text-sm opacity-75 leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Feature Showcase */}
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: <FolderHeart className="h-5 w-5 text-violet-400" />,
                title: "Smart Collections",
                desc: "A single playlist can live in multiple collections—Morning Drive, Road Trip, and Favorites.",
              },
              {
                icon: <Car className="h-5 w-5 text-blue-400" />,
                title: "Dedicated Car Mode",
                desc: "Large touch targets, high contrast, zero clutter. Pick your vibe before you start driving.",
              },
              {
                icon: <QrCode className="h-5 w-5 text-emerald-400" />,
                title: "QR & WhatsApp Sharing",
                desc: "Every public playlist and profile gets a clean share URL and instant scannable QR code.",
              },
              {
                icon: <Users className="h-5 w-5 text-pink-400" />,
                title: "Collaborative Road Trips",
                desc: "Invite friends to drop their favorite playlists into a shared trip collection.",
              },
              {
                icon: <Share2 className="h-5 w-5 text-amber-400" />,
                title: "Creator Profiles",
                desc: "Claim your public @username page to showcase your curated playlists and collections.",
              },
              {
                icon: <ShieldCheck className="h-5 w-5 text-cyan-400" />,
                title: "100% Legitimate",
                desc: "Opens official YouTube / YouTube Music links directly. No downloads, no DRM bypasses.",
              },
            ].map((f) => (
              <Card key={f.title} className="space-y-2.5">
                <div className="h-10 w-10 rounded-xl elevated-surface flex items-center justify-center">
                  {f.icon}
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm opacity-75">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Collection Showcase */}
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">Curated Ride Collections</h2>
              <p className="opacity-75 text-sm mt-1">
                Ready-to-open collections from the HITRIDE community.
              </p>
            </div>
            <Link href="/discover" className="text-sm text-violet-400 hover:underline">
              Browse all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {discover.collections.slice(0, 3).map((col) => (
              <Card key={col.id} className="space-y-3">
                <div
                  className={`h-24 rounded-xl bg-gradient-to-br ${col.coverGradient} p-4 flex items-end justify-between text-white`}
                >
                  <span className="font-bold text-lg">{col.name}</span>
                  <span className="text-xs bg-black/30 px-2.5 py-1 rounded-full">
                    {col.playlistIds.length} playlists
                  </span>
                </div>
                <p className="text-sm opacity-75">{col.description}</p>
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

        {/* Pricing Section */}
        <section id="pricing" className="py-16 px-4 sm:px-6 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold">Simple, Honest Pricing</h2>
            <p className="opacity-75 mt-2 text-sm sm:text-base">
              Start free forever. Upgrade only if you want unlimited collections and creator tools.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <h3 className="text-lg font-bold">FREE</h3>
                <div className="text-3xl font-bold">₹0</div>
                <p className="text-xs opacity-70">Everything you need to organize your rides.</p>
                <ul className="space-y-2 text-sm pt-2">
                  {[
                    `Save up to ${pricing.freePlaylistLimit} playlists`,
                    "Basic collections & Car Mode",
                    "Public @username profile",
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

            <Card className="flex flex-col justify-between space-y-6 border-violet-500/50 relative">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">HITRIDE PLUS</h3>
                  <Badge>Popular</Badge>
                </div>
                <div className="text-3xl font-bold">
                  ₹{pricing.plusMonthlyInr}
                  <span className="text-sm font-normal opacity-70">/mo</span>
                </div>
                <p className="text-xs opacity-70">
                  Or ₹{pricing.plusYearlyInr}/year (save 26%)
                </p>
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
                <p className="text-xs opacity-70">
                  Or ₹{pricing.proYearlyInr}/year
                </p>
                <ul className="space-y-2 text-sm pt-2">
                  {[
                    "Creator-oriented profile branding",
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
        <section className="py-16 px-4 sm:px-6 max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Does HITRIDE download or rehost YouTube music?",
                a: "No. HITRIDE organizes links to official music platforms and opens them via supported external links or permitted embeds. We respect creator rights and platform terms.",
              },
              {
                q: "How does Car Mode work safely?",
                a: "Car Mode gives you large, high-contrast buttons to pick your drive playlist before you start driving or via hands-free controls. Never browse while driving.",
              },
              {
                q: "Can I share my playlists on WhatsApp?",
                a: "Yes! Every public playlist and @username profile has one-click WhatsApp sharing, copyable links, and a scannable QR code.",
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
