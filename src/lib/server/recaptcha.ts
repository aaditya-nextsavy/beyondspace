/**
 * Server-side reCAPTCHA check for the enquiry form.
 * Uses RECAPTCHA_SECRET_KEY. Built for v3 (score + action); a v2 response (no score) is accepted on `success` alone.
 * If the secret key is not set, the check is skipped so local development works without keys.
 */

const VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
/** v3 scores run from 0.0 (likely a bot) to 1.0 (likely a person). Google suggests 0.5 to start. */
const MIN_SCORE = 0.5;
export const RECAPTCHA_ACTION = "enquiry";

/** The public site key for the enquiry form. No NEXT_PUBLIC_ prefix, so pages read it here and pass it down. */
export const recaptchaSiteKey = () => process.env.NEXT_RECAPTCHA_SITE_KEY ?? "";

type VerifyResponse = {
  success: boolean;
  score?: number;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
};

export type RecaptchaResult = { ok: true; skipped?: boolean } | { ok: false; reason: string };

export async function verifyRecaptcha(token: unknown, remoteIp?: string | null): Promise<RecaptchaResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    console.warn("[recaptcha] RECAPTCHA_SECRET_KEY is not set: skipping the check");
    return { ok: true, skipped: true };
  }
  if (typeof token !== "string" || !token) return { ok: false, reason: "missing-token" };

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  let data: VerifyResponse;
  try {
    const res = await fetch(VERIFY_URL, { method: "POST", body, cache: "no-store" });
    data = (await res.json()) as VerifyResponse;
  } catch (err) {
    console.error("[recaptcha] verify request failed", err);
    return { ok: false, reason: "verify-unavailable" };
  }

  if (!data.success) return { ok: false, reason: (data["error-codes"] ?? ["failed"]).join(",") };
  if (data.action !== undefined && data.action !== RECAPTCHA_ACTION) return { ok: false, reason: "wrong-action" };
  if (data.score !== undefined && data.score < MIN_SCORE) return { ok: false, reason: `low-score:${data.score}` };
  return { ok: true };
}
