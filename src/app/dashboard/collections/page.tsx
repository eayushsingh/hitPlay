import { getCurrentUser } from "@/lib/auth/session";
import { getUserCollections } from "@/lib/db/repository";
import { CollectionsManager } from "@/components/dashboard/collections-manager";

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const collections = getUserCollections(user.id);
  return <CollectionsManager initialCollections={collections} />;
}
