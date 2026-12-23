"use client";
/**
 * reCAPTCHA v3 in the browser. The script loads on first use (when the enquiry form gets focus),
 * not with the page, so it costs nothing for visitors who never enquire.
 * The site key comes from the server (NEXT_RECAPTCHA_SITE_KEY, read in app/page.tsx).
 */

type Grecaptcha = {
  ready: (cb: () => void) => void;
  execute: (siteKey: string, opts: { action: string }) => Promise<string>;
};
declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

let loading: Promise<void> | null = null;

export function loadRecaptcha(siteKey: string): Promise<void> {
  if (!siteKey) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null; // allow a retry
      s.remove();
      reject(new Error("reCAPTCHA failed to load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** Returns a token for `action`, or "" when no site key is configured (local development). */
export async function getRecaptchaToken(siteKey: string, action: string): Promise<string> {
  if (!siteKey) return "";
  await loadRecaptcha(siteKey);
  const g = window.grecaptcha;
  if (!g) throw new Error("reCAPTCHA unavailable");
  return new Promise<string>((resolve, reject) => g.ready(() => g.execute(siteKey, { action }).then(resolve, reject)));
}
