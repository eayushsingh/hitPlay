import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { getPublicDiscoverData } from "@/lib/db/repository";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { DiscoverClient } from "@/components/discover/discover-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Discover Playlists — Bollywood, Punjabi, Road Trip & More",
  description:
    "Explore public music playlists and drive collections curated by the HITRIDE community.",
};

export default async function DiscoverPage() {
  const user = await getCurrentUser();
  const data = getPublicDiscoverData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        isAuthenticated={Boolean(user)}
        isAdmin={user?.role === "admin" || user?.role === "moderator"}
      />
      <main className="flex-1">
        <DiscoverClient
          playlists={data.playlists}
          collections={data.collections}
          categories={data.categories}
          popularCreators={data.popularCreators}
        />
      </main>
      <Footer />
    </div>
  );
}
