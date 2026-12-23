import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "HITRIDE — Your Music. Organized. Ready to Ride.",
    template: "%s | HITRIDE",
  },
  description:
    "All your favorite playlists. One beautiful place. One tap away. Organize, share, and launch YouTube music playlists with Car Mode.",
  manifest: "/manifest.json",
  openGraph: {
    title: "HITRIDE — Your Music. Organized. Ready to Ride.",
    description:
      "Collect, organize, manage, share, and discover music playlists across your rides and daily routines.",
    type: "website",
    siteName: "HITRIDE",
  },
  twitter: {
    card: "summary_large_image",
    title: "HITRIDE — Your Music. Organized. Ready to Ride.",
    description: "All your favorite playlists. One beautiful place. One tap away.",
  },
};

export const viewport: Viewport = {
  themeColor: "#060914",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className="dark h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
