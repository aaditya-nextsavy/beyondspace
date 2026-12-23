import type { NextApiRequest, NextApiResponse } from "next";
import { enquiryReasons } from "@/content/site";

type Result = { ok: true } | { ok: false; error: string };

/**
 * Receives the enquiry form.
 * TODO (dev): deliver it. Typical choices: an email service (Resend, Postmark, SES) to the studio inbox,
 * and/or a CRM or sheet. Add spam protection (honeypot field, rate limit or Cloudflare Turnstile).
 */
export default function handler(req: NextApiRequest, res: NextApiResponse<Result>) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  if (!req.body || typeof req.body !== "object") {
    return res.status(400).json({ ok: false, error: "Invalid body" });
  }
  const data = req.body as Record<string, unknown>;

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
    return res.status(422).json({ ok: false, error: "Missing or invalid fields" });
  }

  // TODO: send `enquiry` to the studio. Logged for now so the flow works end to end in development.
  console.info("[enquiry]", enquiry);

  return res.status(200).json({ ok: true });
}
