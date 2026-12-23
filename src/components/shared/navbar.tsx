"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Car, Compass, Disc3, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { Button } from "@/components/ui/primitives";

export function Navbar({
  isAuthenticated = false,
  isAdmin = false,
}: {
  isAuthenticated?: boolean;
  isAdmin?: boolean;
}) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl border-b border-white/10 bg-[#060914]/80 dark:bg-[#060914]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-violet-600/30">
            <Disc3 className="h-5 w-5" />
          </span>
          <span>HITRIDE</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/discover" className="opacity-80 hover:opacity-100 flex items-center gap-1.5">
            <Compass className="h-4 w-4 text-violet-400" />
            Discover
          </Link>
          <Link href="/car-mode" className="opacity-80 hover:opacity-100 flex items-center gap-1.5">
            <Car className="h-4 w-4 text-blue-400" />
            Car Mode
          </Link>
          <Link href="/guides" className="opacity-80 hover:opacity-100">
            Guides
          </Link>
          <Link href="/pricing" className="opacity-80 hover:opacity-100">
            Pricing
          </Link>
          {isAdmin && (
            <Link href="/admin" className="text-amber-400 hover:underline">
              Admin
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="h-9 w-9 rounded-xl elevated-surface flex items-center justify-center cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button size="md">Open Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="md">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="md">Get Started Free</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded-xl elevated-surface"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 px-4 py-4 space-y-3 bg-[#0d1224]">
          <Link href="/discover" className="block py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
            Discover Playlists
          </Link>
          <Link href="/car-mode" className="block py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
            Car Mode
          </Link>
          <Link href="/guides" className="block py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
            Music Guides
          </Link>
          <Link href="/pricing" className="block py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
            Pricing
          </Link>
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="h-10 px-3 rounded-xl elevated-surface text-xs flex items-center gap-1.5"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              Theme
            </button>
            {isAuthenticated ? (
              <Link href="/dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button className="w-full">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">Sign In</Button>
                </Link>
                <Link href="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Start Free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
