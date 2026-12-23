import Link from "next/link";
import { Disc3 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-base">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white">
              <Disc3 className="h-4 w-4" />
            </span>
            HITRIDE
          </div>
          <p className="opacity-70 text-xs leading-relaxed">
            Your Music. Your Ride. Your Vibe. All your favorite playlists in one
            beautiful place, one tap away.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Product</h4>
          <ul className="space-y-2 opacity-75 text-xs">
            <li><Link href="/discover" className="hover:underline">Discover Playlists</Link></li>
            <li><Link href="/car-mode" className="hover:underline">Car Mode</Link></li>
            <li><Link href="/pricing" className="hover:underline">Pricing</Link></li>
            <li><Link href="/guides" className="hover:underline">Music Guides</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Creators & Social</h4>
          <ul className="space-y-2 opacity-75 text-xs">
            <li><Link href="/@hitesh" className="hover:underline">Founder Profile (@hitesh)</Link></li>
            <li><Link href="/register" className="hover:underline">Create Free Account</Link></li>
            <li><Link href="/dashboard" className="hover:underline">User Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Compliance & Trust</h4>
          <p className="opacity-70 text-xs leading-relaxed">
            HITRIDE organizes links to official music platforms and respects
            third-party terms. We never host, download, or bypass DRM or
            platform subscriptions.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs opacity-60">
        © {new Date().getFullYear()} HITRIDE. Built for music lovers & road trips.
      </div>
    </footer>
  );
}
