import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export default function OfflinePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 text-center">
      <div className="surface-card rounded-3xl p-8 max-w-md space-y-4">
        <div className="h-14 w-14 mx-auto rounded-2xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
          <WifiOff className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold">You are offline</h1>
        <p className="text-sm opacity-75">
          HITRIDE needs an active internet connection to sync playlists and open
          external music platforms. Reconnect and try again.
        </p>
        <Link href="/">
          <Button>Retry</Button>
        </Link>
      </div>
    </main>
  );
}
