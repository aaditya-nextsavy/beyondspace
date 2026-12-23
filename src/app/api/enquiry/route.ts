import { NextResponse } from "next/server";
import { enquiryReasons } from "@/content/site";

/**
 * Receives the enquiry form.
 * TODO (dev): deliver it. Typical choices: an email service (Resend, Postmark, SES) to the studio inbox,
 * and/or a CRM or sheet. Add spam protection (honeypot field, rate limit or Cloudflare Turnstile).
 */
export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid body" }, { status: 400 });
  }
  const str = (k: string, max = 2000) => (typeof data[k] === "string" ? (data[k] as string).trim().slice(0, max) : "");
  const enquiry = {
    reason: str("reason", 60),
    name: str("name", 120),
    email: str("email", 200),
    phone: str("phone", 40),
    city: str("city", 120),
    message: str("message", 4000),
    receivedAt: new Date().toISOString(),
  };
  if (!enquiry.name || !/^\S+@\S+\.\S+$/.test(enquiry.email) || !(enquiry.reason in enquiryReasons)) {
    return NextResponse.json({ ok: false, error: "Missing or invalid fields" }, { status: 422 });
  }

  // TODO: send `enquiry` to the studio. Logged for now so the flow works end to end in development.
  console.info("[enquiry]", enquiry);

  return NextResponse.json({ ok: true });
}
