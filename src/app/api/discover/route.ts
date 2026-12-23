import { NextResponse } from "next/server";
import { getPublicDiscoverData } from "@/lib/db/repository";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`discover:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || undefined;
  const category = searchParams.get("category") || undefined;

  return NextResponse.json(getPublicDiscoverData({ search, category }));
}
