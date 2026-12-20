import { NextRequest, NextResponse } from "next/server";
import { insertSubmission, isDbConfigured } from "@/lib/db";
import { sendCollaborationEmail, isEmailConfigured } from "@/lib/email";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rateLimit";

// Each submission writes a row and sends an email, so both the database
// and the Resend quota are worth protecting.
const MAX_SUBMISSIONS = 5;
const WINDOW_MS = 60 * 60 * 1000;

// Field caps, so a single request can't post a novel into the table.
const MAX_NAME = 120;
const MAX_EMAIL = 254;
const MAX_CATEGORY = 60;
const MAX_FIELD = 4000;
const MAX_FIELDS = 25;

// Deliberately permissive: something@something.tld, no spaces.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  const limit = rateLimit(`collaborate:${clientIp(req)}`, MAX_SUBMISSIONS, WINDOW_MS);
  if (!limit.ok) {
    return tooManyRequests(
      limit.retryAfter,
      "You've sent several messages already. Please try again later."
    );
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const category = clean(body.category, MAX_CATEGORY);
  const name = clean(body.name, MAX_NAME);
  const email = clean(body.email, MAX_EMAIL);

  if (!category || !name || !email) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "That email address doesn't look valid." }, { status: 400 });
  }

  // Only keep string fields, capped in both count and length.
  const data: Record<string, string> = {};
  if (body.data && typeof body.data === "object") {
    for (const [key, value] of Object.entries(body.data as Record<string, unknown>)) {
      if (Object.keys(data).length >= MAX_FIELDS) break;
      const text = clean(value, MAX_FIELD);
      if (text) data[clean(key, 80)] = text;
    }
  }

  if (!isDbConfigured()) {
    return NextResponse.json(
      { error: "The database isn't configured yet. Set DATABASE_URL in your environment." },
      { status: 503 }
    );
  }

  try {
    await insertSubmission({ category, name, email, data });
  } catch (err) {
    console.error("Failed to save submission:", err);
    return NextResponse.json(
      { error: "Failed to save your submission. Please try again." },
      { status: 500 }
    );
  }

  let emailResult: { sent: boolean; reason?: string } = { sent: false, reason: "not attempted" };
  if (isEmailConfigured()) {
    emailResult = await sendCollaborationEmail({ category, name, email, data });
  }

  return NextResponse.json({ ok: true, emailSent: emailResult.sent });
}
