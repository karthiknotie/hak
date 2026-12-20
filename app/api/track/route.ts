import { NextRequest, NextResponse } from "next/server";
import { trackPageview, isDbConfigured } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rateLimit";

// Enough for real browsing, far too few to inflate the numbers with a loop.
const MAX_VIEWS = 60;
const WINDOW_MS = 60 * 1000;

export async function POST(req: NextRequest) {
  if (!isDbConfigured()) {
    // Silently no-op — analytics shouldn't break the site if the DB isn't set up yet.
    return NextResponse.json({ ok: false, reason: "db not configured" });
  }

  const limit = rateLimit(`track:${clientIp(req)}`, MAX_VIEWS, WINDOW_MS);
  if (!limit.ok) {
    // Drop it quietly: a throttled beacon is not an error worth showing.
    return NextResponse.json({ ok: false, reason: "rate limited" });
  }

  const body = await req.json().catch(() => null);
  const rawPath = typeof body?.path === "string" ? body.path : "/";
  // Only ever record a same-site path, so nobody can write junk rows.
  const path = rawPath.startsWith("/") ? rawPath.slice(0, 300) : "/";
  const referrer = typeof body?.referrer === "string" ? body.referrer.slice(0, 300) : null;

  try {
    await trackPageview(path, referrer);
  } catch (err) {
    console.error("Failed to track pageview:", err);
  }

  return NextResponse.json({ ok: true });
}
