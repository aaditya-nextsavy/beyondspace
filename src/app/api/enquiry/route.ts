import { NextResponse } from "next/server";
import { enquiryReasons } from "@/content/site";
import { CHECKED_FIELDS, fieldError } from "@/lib/enquiryFields";
import { mailConfig, sendEnquiryEmails } from "@/lib/server/email";
import { verifyRecaptcha } from "@/lib/server/recaptcha";

// nodemailer and fs need Node, not the Edge runtime.
export const runtime = "nodejs";

/**
 * Receives the enquiry form: checks reCAPTCHA, validates the fields, then emails the studio
 * and sends the customer a confirmation. See .env.example for the settings it reads.
 */
export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid body" }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const captcha = await verifyRecaptcha(data.recaptchaToken, ip);
  if (!captcha.ok) {
    console.warn("[enquiry] reCAPTCHA rejected:", captcha.reason);
    return NextResponse.json({ ok: false, error: "reCAPTCHA check failed" }, { status: 403 });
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
  if (CHECKED_FIELDS.some((k) => fieldError(k, enquiry[k])) || !(enquiry.reason in enquiryReasons)) {
    return NextResponse.json({ ok: false, error: "Missing or invalid fields" }, { status: 422 });
  }

  const mail = mailConfig();
  if ("missing" in mail) {
    // In development, log the enquiry so the form works without mail settings. In production, fail loudly
    // rather than tell the visitor it was sent.
    console.warn("[enquiry] mail not configured, missing:", mail.missing.join(", "));
    if (process.env.NODE_ENV !== "production") {
      console.info("[enquiry]", enquiry);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false, error: "Mail is not configured" }, { status: 500 });
  }

  try {
    const { studio, confirmation } = await sendEnquiryEmails(enquiry, mail.config);
    if (studio.status === "rejected") {
      console.error("[enquiry] studio notification failed", studio.reason);
      return NextResponse.json({ ok: false, error: "Could not send" }, { status: 502 });
    }
    // The studio has the enquiry; a failed confirmation is logged but does not fail the request.
    if (confirmation.status === "rejected") console.error("[enquiry] confirmation failed", confirmation.reason);
  } catch (err) {
    console.error("[enquiry] sending failed", err);
    return NextResponse.json({ ok: false, error: "Could not send" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
