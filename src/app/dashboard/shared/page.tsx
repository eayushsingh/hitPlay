import Link from "next/link";
import { Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getSharedWithUserCollections } from "@/lib/db/repository";
import { Card, EmptyState } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function SharedWithMePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const shared = getSharedWithUserCollections(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Shared With Me</h1>
        <p className="text-sm opacity-70">
          Collaborative collections where you have been invited to contribute playlists.
        </p>
      </div>

      {shared.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No shared collections yet"
          description="When friends invite you to a collaborative road-trip collection, it will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {shared.map((col) => (
            <Link key={col.id} href={`/dashboard/collections/${col.id}`}>
              <Card className="space-y-3 hover:border-violet-500/40">
                <div
                  className={`h-24 rounded-xl bg-gradient-to-br ${col.coverGradient} p-4 flex items-end text-white font-bold`}
                >
                  {col.name}
                </div>
                <p className="text-xs opacity-75">{col.description}</p>
                <div className="text-xs text-violet-400">
                  {col.playlistIds.length} playlists · Collaborative
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
