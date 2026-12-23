import crypto from "crypto";
import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { trackEvent } from "@/lib/analytics/tracker";
import { readDb, updateDb } from "@/lib/db/local-store";
import { toPublicProfile } from "@/lib/db/repository";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { registerSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { email, password, username, displayName, referralCode } = parsed.data;
    const db = readDb();

    if (db.users.some((u) => u.email === email)) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    if (db.users.some((u) => u.username === username)) {
      return NextResponse.json(
        { error: "This username is already taken. Please choose another." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const referrer = referralCode
      ? db.users.find(
          (u) => u.referralCode.toLowerCase() === referralCode.toLowerCase()
        )
      : undefined;

    const newUser = updateDb((store) => {
      const created = {
        id: userId,
        email,
        passwordHash: hashPassword(password),
        username,
        displayName,
        bio: "",
        socialLinks: {},
        isPublic: true,
        role: "user" as const,
        tier: "free" as const,
        referralCode: `${username.slice(0, 6).toUpperCase()}${crypto
          .randomBytes(2)
          .toString("hex")
          .toUpperCase()}`,
        referredBy: referrer?.id,
        emailVerified: true,
        isSuspended: false,
        createdAt: now,
        updatedAt: now,
      };
      store.users.push(created);

      if (referrer && store.adminSettings.referrals.enabled) {
        const referrerRewardCount = store.referrals.filter(
          (r) => r.referrerId === referrer.id
        ).length;
        if (referrerRewardCount < store.adminSettings.referrals.maxRewardsPerUser) {
          store.referrals.push({
            id: crypto.randomUUID(),
            referrerId: referrer.id,
            referredUserId: userId,
            status: "qualified",
            rewardDays: store.adminSettings.referrals.rewardDays,
            createdAt: now,
          });
        }
      }

      return created;
    });

    await setSessionCookie(newUser.id, newUser.role);
    trackEvent("signup", newUser.id, { username: newUser.username });
    if (referrer) {
      trackEvent("referral_conversion", referrer.id, { referredUserId: newUser.id });
    }

    return NextResponse.json({ user: toPublicProfile(newUser) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to create account" }, { status: 500 });
  }
}
