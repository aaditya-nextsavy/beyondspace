# Enquiry email templates

The enquiry form posts to `POST /api/enquiry` (`src/app/api/enquiry/route.ts`). When delivery is wired up, that route should send these two emails.

| File | Sent to | Suggested subject |
| --- | --- | --- |
| `enquiry-confirmation.html` | The person who filled in the form | `Thank you for writing to Beyond Spaces` |
| `enquiry-studio-notification.html` | The studio inbox, `hello@beyondspaces.in` (set `replyTo` to the customer's email) | `New enquiry from {{name}} – {{reason}}` |

## Placeholders

Replace every `{{...}}` before sending.

| Placeholder | Used in | Value |
| --- | --- | --- |
| `{{siteUrl}}` | both | Live site origin, no trailing slash, e.g. `https://beyondspaces.in` |
| `{{name}}` | both | `name` from the request |
| `{{reason}}` | both | `reason` from the request, e.g. `Interior & Spatial Design` (one of `enquiryReasons` in `src/content/site.ts`) |
| `{{email}}` | studio | `email` from the request |
| `{{phone}}` | studio | `phone` from the request, or `Not provided` if empty |
| `{{city}}` | studio | `city` from the request, or `Not provided` if empty |
| `{{message}}` | studio | `message` from the request, or `No message provided.` if empty |
| `{{submittedAt}}` | studio | e.g. `23 Dec 2026, 10:45 AM IST` (the studio's time zone is `Asia/Kolkata`) |
| `{{year}}` | confirmation | Current year |
| `{{whatsappUrl}}` | confirmation | `contact.whatsapp` in `src/content/site.ts` |
| `{{instagramUrl}}`, `{{linkedinUrl}}`, `{{pinterestUrl}}` | confirmation | `contact.social` in `src/content/site.ts` (still `#` placeholders there) |

**Escape user input.** HTML-escape `name`, `email`, `phone`, `city`, `reason` and `message` (`&`, `<`, `>`, `"`) before inserting them, then turn newlines in `message` into `<br />`.

The confirmation footer has the studio email and phone written in. If `contact` in `src/content/site.ts` changes, update them here too.

## Palette

Taken from `src/styles/base.css`: ink `#292621` (text, button, accents), stone `#77726D` (secondary text), grey `#DAD6D0` (borders), bg `#F5F1EE` (table stripes, message panel, button text). Headings ask for Cormorant Garamond and fall back to Georgia, because most inboxes don't load web fonts.

## Images

The templates point at `{{siteUrl}}/images/email/*.png`, but `src/lib/server/email.ts` swaps each of those for an inline attachment (`cid:`) when sending. The logo and social icons travel inside the email, so they show without a public `SITE_URL` (including from `localhost`), and Gmail and Outlook don't block them as remote images. The files come from `public/images/email/`.

To regenerate them after a logo change: `node scripts/generate-email-assets.mjs`.
