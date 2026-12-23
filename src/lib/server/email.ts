/**
 * Sends the two enquiry emails over SMTP (nodemailer), using the HTML in /email-templates:
 *  - enquiry-studio-notification.html  to ENQUIRY_TO_EMAIL, reply-to set to the customer
 *  - enquiry-confirmation.html         to the customer
 * Env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, ENQUIRY_TO_EMAIL, SITE_URL.
 * Images (logo, social icons) are attached to each email and shown inline (cid:), so they appear without
 * a public SITE_URL and aren't blocked like remote images. next.config.ts traces /email-templates and
 * public/images/email into the /api/enquiry bundle so the files exist on Vercel.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { contact } from "@/content/site";

export type Enquiry = {
  reason: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  message: string;
  receivedAt: string;
};

type MailConfig = {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  siteUrl: string;
};

/** Reads the mail settings, or returns the names of the ones that are missing. */
export function mailConfig(): { config: MailConfig } | { missing: string[] } {
  const env = process.env;
  const required = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "ENQUIRY_TO_EMAIL"] as const;
  const missing = required.filter((k) => !env[k]);
  if (missing.length) return { missing };
  return {
    config: {
      host: env.SMTP_HOST!,
      port: Number(env.SMTP_PORT) || 465,
      user: env.SMTP_USER!,
      pass: env.SMTP_PASS!,
      from: env.MAIL_FROM || `"Beyond Spaces" <${env.SMTP_USER}>`,
      to: env.ENQUIRY_TO_EMAIL!,
      siteUrl: (env.SITE_URL || "").replace(/\/+$/, ""),
    },
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const templateCache = new Map<string, string>();
async function template(file: string) {
  let html = templateCache.get(file);
  if (!html) {
    html = await readFile(path.join(process.cwd(), "email-templates", file), "utf8");
    templateCache.set(file, html);
  }
  return html;
}

/**
 * Swaps each {{siteUrl}}/images/email/<file>.png for an inline attachment (cid:) and returns the attachments.
 * Runs before fill(), so it only touches the template's own images.
 */
function inlineImages(html: string) {
  const files = new Set<string>();
  const out = html.replace(/\{\{siteUrl\}\}\/images\/email\/([\w-]+\.png)/g, (_m, file: string) => {
    files.add(file);
    return `cid:${file}@beyondspaces`;
  });
  const attachments = [...files].map((file) => ({
    filename: file,
    path: path.join(process.cwd(), "public", "images", "email", file),
    cid: `${file}@beyondspaces`,
    contentDisposition: "inline" as const,
  }));
  return { html: out, attachments };
}

/** Fills {{placeholders}}. Values must already be HTML-safe. */
const fill = (html: string, values: Record<string, string>) =>
  html.replace(/\{\{(\w+)\}\}/g, (m, key: string) => (key in values ? values[key] : m));

function formatSubmittedAt(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleString("en-GB", {
    timeZone: contact.timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${date.replace(/\b(am|pm)\b/, (x) => x.toUpperCase())} IST`;
}

export async function sendEnquiryEmails(enquiry: Enquiry, config: MailConfig) {
  const e = {
    name: escapeHtml(enquiry.name),
    email: escapeHtml(enquiry.email),
    reason: escapeHtml(enquiry.reason),
    phone: enquiry.phone ? escapeHtml(enquiry.phone) : "Not provided",
    city: enquiry.city ? escapeHtml(enquiry.city) : "Not provided",
    message: enquiry.message ? escapeHtml(enquiry.message).replace(/\r?\n/g, "<br />") : "No message provided.",
  };
  const shared = { siteUrl: config.siteUrl, name: e.name, reason: e.reason };

  const [studioTpl, confirmTpl] = await Promise.all([
    template("enquiry-studio-notification.html"),
    template("enquiry-confirmation.html"),
  ]);
  const submittedAt = formatSubmittedAt(enquiry.receivedAt);

  const studioInline = inlineImages(studioTpl);
  const confirmInline = inlineImages(confirmTpl);
  const studioHtml = fill(studioInline.html, { ...shared, ...e, submittedAt });
  const confirmHtml = fill(confirmInline.html, {
    ...shared,
    year: String(new Date().getFullYear()),
    whatsappUrl: contact.whatsapp,
    instagramUrl: contact.social.instagram,
    linkedinUrl: contact.social.linkedin,
    pinterestUrl: contact.social.pinterest,
  });

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: { user: config.user, pass: config.pass },
  });

  const studio = transporter.sendMail({
    from: config.from,
    to: config.to,
    replyTo: { name: enquiry.name, address: enquiry.email },
    subject: `New enquiry from ${enquiry.name} – ${enquiry.reason}`,
    html: studioHtml,
    attachments: studioInline.attachments,
    text: [
      `New enquiry received (${submittedAt})`,
      "",
      `Enquiring about: ${enquiry.reason}`,
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `Phone: ${enquiry.phone || "Not provided"}`,
      `City: ${enquiry.city || "Not provided"}`,
      "",
      "Message:",
      enquiry.message || "No message provided.",
    ].join("\n"),
  });

  const confirmation = transporter.sendMail({
    from: config.from,
    to: { name: enquiry.name, address: enquiry.email },
    replyTo: config.to,
    subject: "Thank you for writing to Beyond Spaces",
    html: confirmHtml,
    attachments: confirmInline.attachments,
    text: [
      `Dear ${enquiry.name},`,
      "",
      "Thank you for writing to Beyond Spaces.",
      `We have received your enquiry about ${enquiry.reason}. The studio is reading the details you shared and will get back to you as soon as possible.`,
      "",
      "Warm regards,",
      "Krupa Shah",
      "Founder, Beyond Spaces",
      "",
      `${contact.email} · ${contact.phoneDisplay}`,
    ].join("\n"),
  });

  const [studioResult, confirmationResult] = await Promise.allSettled([studio, confirmation]);
  return { studio: studioResult, confirmation: confirmationResult };
}
