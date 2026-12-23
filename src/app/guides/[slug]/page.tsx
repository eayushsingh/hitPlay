import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { readDb } from "@/lib/db/local-store";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = readDb();
  const guide = db.guides.find((g) => g.slug === slug && g.isPublished);
  if (!guide) return { title: "Guide Not Found" };
  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const db = readDb();
  const guide = db.guides.find((g) => g.slug === slug && g.isPublished);
  if (!guide) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar isAuthenticated={Boolean(user)} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Link href="/guides" className="inline-flex items-center gap-1.5 text-xs opacity-75 hover:opacity-100">
          <ArrowLeft className="h-3.5 w-3.5" />
          All Guides
        </Link>
        <Card className="p-6 sm:p-10 space-y-5">
          <Badge>{guide.categorySlug}</Badge>
          <h1 className="text-2xl sm:text-4xl font-bold">{guide.title}</h1>
          <p className="text-base opacity-80 leading-relaxed">{guide.excerpt}</p>
          <hr className="border-white/10" />
          <p className="text-sm sm:text-base opacity-90 leading-relaxed whitespace-pre-line">
            {guide.content}
          </p>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
