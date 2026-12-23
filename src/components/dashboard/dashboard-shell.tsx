"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Car,
  Compass,
  Disc3,
  FolderHeart,
  Heart,
  Home,
  ListMusic,
  LogOut,
  Menu,
  Moon,
  Settings,
  Share2,
  Shield,
  Sun,
  User,
  Users,
  X,
} from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";
import type { PublicProfile } from "@/types/domain";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/playlists", label: "My Playlists", icon: ListMusic },
  { href: "/dashboard/collections", label: "Collections", icon: FolderHeart },
  { href: "/dashboard/favorites", label: "Favorites", icon: Heart },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/dashboard/shared", label: "Shared With Me", icon: Users },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  user,
  children,
}: {
  user: PublicProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const SidebarContent = (
    <div className="flex flex-col h-full p-4 justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg">
            <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white">
              <Disc3 className="h-4 w-4" />
            </span>
            HITRIDE
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-8 w-8 rounded-lg elevated-surface flex items-center justify-center cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <Link
          href="/car-mode"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 bg-gradient-to-r from-violet-600/20 to-blue-600/20 border border-violet-500/30 text-sm font-semibold text-violet-300 hover:border-violet-400"
        >
          <Car className="h-4 w-4 text-blue-400" />
          Launch Car Mode
        </Link>

        <nav className="space-y-1" aria-label="Dashboard Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                    : "opacity-80 hover:opacity-100 hover:bg-white/5"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          {(user.role === "admin" || user.role === "moderator") && (
            <Link
              href="/admin"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-amber-400 hover:bg-amber-500/10"
            >
              <Shield className="h-4 w-4" />
              Admin Panel
            </Link>
          )}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-white/10">
        <Link
          href={`/@${user.username}`}
          className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-white/5"
        >
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-white flex items-center justify-center font-bold text-sm">
            {user.displayName.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold truncate">{user.displayName}</div>
            <div className="text-xs opacity-60 truncate">
              @{user.username} · {user.tier.toUpperCase()}
            </div>
          </div>
          <Share2 className="h-3.5 w-3.5 opacity-60" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 border-r border-white/10 surface-card rounded-none">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 border-b border-white/10 surface-card rounded-none">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold">
          <Disc3 className="h-5 w-5 text-violet-400" />
          HITRIDE
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/car-mode"
            className="px-3 py-1.5 rounded-lg bg-violet-600/20 text-violet-300 text-xs font-semibold flex items-center gap-1"
          >
            <Car className="h-3.5 w-3.5" />
            Car
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle dashboard menu"
            className="p-2 rounded-lg elevated-surface"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/70">
          <div className="w-72 h-full surface-card rounded-none">{SidebarContent}</div>
        </div>
      )}

      <main className="flex-1 min-w-0 p-4 sm:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
