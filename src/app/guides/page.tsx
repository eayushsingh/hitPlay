import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Music Discovery Guides — Road Trips, Bollywood & Workout",
  description:
    "Editorial guides on organizing the best road trip, Hindi driving, Punjabi, and workout playlists.",
};

export default async function GuidesPage() {
  const user = await getCurrentUser();
  const db = readDb();
  const guides = db.guides.filter((g) => g.isPublished);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar isAuthenticated={Boolean(user)} />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="space-y-2">
          <Badge>
            <BookOpen className="h-3.5 w-3.5 mr-1" />
            Editorial Guides
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">HITRIDE Music Guides</h1>
          <p className="text-sm opacity-75">
            Curated ideas for road trips, daily commutes, workouts, and weekend drives.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((guide) => (
            <Link key={guide.id} href={`/guides/${guide.slug}`}>
              <Card className="h-full space-y-3 hover:border-violet-500/40 transition-colors">
                <div className="flex items-center justify-between text-xs opacity-65">
                  <span className="uppercase text-violet-400 font-semibold">
                    {guide.categorySlug}
                  </span>
                  <span>{guide.readTimeMinutes} min read</span>
                </div>
                <h2 className="text-lg font-bold">{guide.title}</h2>
                <p className="text-sm opacity-75">{guide.excerpt}</p>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
