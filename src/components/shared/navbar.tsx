"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Car, Menu, Moon, Search, Sparkles, Sun, X } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { HitrideLogo } from "@/components/shared/hitride-logo";
import { CommandSearchModal } from "@/components/shared/command-search";

export function Navbar({
  isAuthenticated = false,
  isAdmin = false,
}: {
  isAuthenticated?: boolean;
  isAdmin?: boolean;
}) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-white/[0.07] bg-[#050507]/85">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/">
              <HitrideLogo size="md" />
            </Link>

            <nav className="hidden lg:flex items-center gap-5 text-xs font-medium tracking-wide">
              <Link href="/discover" className="opacity-70 hover:opacity-100 transition-opacity">
                Discover
              </Link>
              <Link href="/guides" className="opacity-70 hover:opacity-100 transition-opacity">
                Guides
              </Link>
              <Link href="/pricing" className="opacity-70 hover:opacity-100 transition-opacity">
                Pricing
              </Link>
              {isAdmin && (
                <Link href="/admin" className="text-amber-400 hover:underline">
                  Admin
                </Link>
              )}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            <Link
              href="/car-mode"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] px-3.5 py-1.5 text-xs font-medium transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              Car Mode
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-3 py-1.5 text-xs opacity-80 hover:opacity-100 transition-colors cursor-pointer"
            >
              <span className="font-mono text-[11px] opacity-70">Cmd + K</span>
              <Search className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="h-8 w-8 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] flex items-center justify-center cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="rounded-full bg-white text-slate-950 hover:bg-slate-200 px-4 py-1.5 text-xs font-semibold transition-colors"
              >
                Open Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-white text-slate-950 hover:bg-slate-200 px-4 py-1.5 text-xs font-semibold transition-colors"
              >
                Login
              </Link>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="p-2 rounded-full bg-white/[0.05] border border-white/10"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="p-2 rounded-full bg-white/[0.05] border border-white/10"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 px-4 py-4 space-y-3 bg-[#0b0b0f]">
            <Link href="/discover" className="block py-1.5 text-sm font-medium" onClick={() => setMobileOpen(false)}>
              Discover Playlists
            </Link>
            <Link href="/car-mode" className="flex items-center gap-2 py-1.5 text-sm font-medium" onClick={() => setMobileOpen(false)}>
              <Car className="h-4 w-4 text-blue-400" />
              Car Mode
            </Link>
            <Link href="/guides" className="block py-1.5 text-sm font-medium" onClick={() => setMobileOpen(false)}>
              Music Guides
            </Link>
            <Link href="/pricing" className="block py-1.5 text-sm font-medium" onClick={() => setMobileOpen(false)}>
              Pricing
            </Link>
            <div className="flex items-center gap-2 pt-2">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-full bg-white text-slate-950 py-2 text-xs font-semibold"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-full border border-white/15 py-2 text-xs font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-full bg-white text-slate-950 py-2 text-xs font-semibold"
                  >
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
