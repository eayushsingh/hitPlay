import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Badge, Card } from "@/components/ui/primitives";
import { PublicProfileActions } from "@/components/profile/public-profile-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const db = readDb();
  const profile = db.users.find((u) => u.username === username.toLowerCase() && u.isPublic);
  if (!profile) return { title: "Creator Not Found" };

  return {
    title: `${profile.displayName} (@${profile.username})`,
    description: profile.bio || `Explore playlists curated by @${profile.username} on HITRIDE.`,
    alternates: { canonical: `/@${profile.username}` },
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const currentUser = await getCurrentUser();
  const db = readDb();
  const profile = db.users.find((u) => u.username === username.toLowerCase());

  if (!profile || (!profile.isPublic && profile.id !== currentUser?.id)) {
    notFound();
  }

  const playlists = db.playlists.filter(
    (p) => p.userId === profile.id && p.isPublic
  );
  const collections = db.collections.filter(
    (c) => c.userId === profile.id && c.isPublic
  );
  const followerCount = db.follows.filter((f) => f.followingId === profile.id).length;
  const isFollowing = currentUser
    ? db.follows.some(
        (f) => f.followerId === currentUser.id && f.followingId === profile.id
      )
    : false;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar isAuthenticated={Boolean(currentUser)} />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <Card className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white flex items-center justify-center text-2xl font-bold shrink-0">
              {profile.displayName.slice(0, 1).toUpperCase()}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{profile.displayName}</h1>
                <Badge>{profile.tier.toUpperCase()}</Badge>
              </div>
              <div className="text-sm text-violet-400">@{profile.username}</div>
              {profile.bio && <p className="text-sm opacity-80 max-w-xl">{profile.bio}</p>}
              {profile.location && (
                <div className="text-xs opacity-65 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                </div>
              )}
            </div>
          </div>

          <PublicProfileActions
            targetUserId={profile.id}
            username={profile.username}
            displayName={profile.displayName}
            initialFollowing={isFollowing}
            initialFollowerCount={followerCount}
            isSelf={currentUser?.id === profile.id}
          />
        </Card>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">
            Public Playlists ({playlists.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlists.map((pl) => (
              <Card key={pl.id} className="space-y-3">
                <div
                  className={`h-24 rounded-xl bg-gradient-to-br ${pl.coverGradient} p-3 flex items-end justify-between text-white`}
                >
                  <span className="text-xs uppercase font-semibold bg-black/30 px-2 py-0.5 rounded-full">
                    {pl.categorySlug}
                  </span>
                  <a
                    href={pl.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-white text-slate-950 rounded-full px-2.5 py-1 text-xs font-bold"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <Link href={`/p/${pl.slug}`} className="font-semibold block truncate hover:text-violet-400">
                  {pl.title}
                </Link>
              </Card>
            ))}
          </div>
        </section>

        {collections.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Public Collections</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {collections.map((col) => (
                <Card key={col.id} className="space-y-1.5">
                  <div className="font-semibold">{col.name}</div>
                  <p className="text-xs opacity-75">{col.description}</p>
                  <div className="text-xs text-violet-400">
                    {col.playlistIds.length} playlists
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
