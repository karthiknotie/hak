import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, MAX_AGE_MS, createSessionToken } from "@/lib/adminAuth";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rateLimit";

// 5 attempts per IP per 15 minutes. A single shared password needs this.
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

export async function POST(req: NextRequest) {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD is not configured on the server." },
      { status: 500 }
    );
  }

  const limit = rateLimit(`login:${clientIp(req)}`, MAX_ATTEMPTS, WINDOW_MS);
  if (!limit.ok) {
    return tooManyRequests(
      limit.retryAfter,
      "Too many login attempts. Try again in a few minutes."
    );
  }

  const body = await req.json().catch(() => null);
  const password = body?.password;

  if (typeof password !== "string" || !timingSafeEqual(password, adminPassword)) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  const token = await createSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(MAX_AGE_MS / 1000),
  });
  return res;
}
