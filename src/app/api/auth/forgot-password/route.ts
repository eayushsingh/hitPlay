import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    // Never reveal whether an email exists to prevent account enumeration
    return NextResponse.json({
      message:
        "If an account exists for that email, password reset instructions have been prepared. (Configure SMTP or Supabase Auth in production to send emails.)",
    });
  } catch {
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
