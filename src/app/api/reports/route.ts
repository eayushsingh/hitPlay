import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { updateDb } from "@/lib/db/local-store";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { reportInputSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`report:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reports submitted. Please try again later." },
      { status: 429 }
    );
  }

  const user = await getCurrentUser();
  try {
    const body = await req.json();
    const parsed = reportInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid report" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const report = updateDb((db) => {
      const created = {
        id: `rep-${crypto.randomUUID().slice(0, 8)}`,
        reporterId: user?.id,
        targetType: parsed.data.targetType,
        targetId: parsed.data.targetId,
        reason: parsed.data.reason,
        details: parsed.data.details,
        status: "open" as const,
        createdAt: now,
        updatedAt: now,
      };
      db.reports.unshift(created);
      return created;
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 });
  }
}
