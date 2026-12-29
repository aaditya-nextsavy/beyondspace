# Beyond Spaces — website

Single-page site for Beyond Spaces, the interior and spatial design studio led by Krupa Shah.
Next.js 16 (App Router) · React 19 · TypeScript · three.js · Lenis.

| | |
|---|---|
| Design (Figma) | https://www.figma.com/design/19rtgIPW0lEcsKAuvSCFjq/Beyond-Space?node-id=59-8 (page "Final Design") |
| Live prototype (motion reference) | https://claude.ai/artifact/9PdKrHVYLsJuuMaL4DyAHK |

The Figma page has a **Foundations** frame (breakpoints, colour, type, motion) and one column per
breakpoint: Desktop 1920, Laptop 1440, Tablet 834, Mobile 390. Each column holds the full page, the two
later hero scroll stages, and the drawers. Colours and the gutter are Figma variables; type roles are
text styles. **The prototype is the reference for anything that moves**; this codebase reproduces it.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
npm run typecheck
npm run lint         # eslint (Next 16 core-web-vitals config)
npm run format       # prettier
```

Node 20+. Fonts are self-hosted, so the build needs no network access.

## Structure

```
src/
  app/
    layout.tsx            fonts (next/font/local), metadata, global CSS imports
    page.tsx              renders <Site />
    api/enquiry/route.ts  receives the enquiry form: checks reCAPTCHA, emails the studio and the customer
    privacy/page.tsx      Privacy policy
    terms/page.tsx        Terms of use
    not-found.tsx         404 for every unknown address (real 404 status)
    fonts/                Bodoni Moda (variable, wght + opsz), Cormorant Garamond 300, Montserrat 400/500
  components/
    Site.tsx              page order; drawers sit outside .page so the page never moves
    Nav.tsx               the hairline menu (rides with the hero, then docks)
    Hero.tsx              loader + sticky scroll story
    WorkGallery.tsx       Selected Work, WebGL (three.js loaded on demand)
    Services.tsx          services ledger (row photo + Enquire cursor) + offerings
    Testimonials.tsx      quotes, films inside the monogram, film lightbox
    Invite.tsx            closing invitation
    Footer.tsx            the facade footer (Privacy and Terms links sit in its bottom row)
    Shell.tsx             frame for the inner pages: menu docked, no loader, same drawers
    LegalPage.tsx         title, contents that follow the reader, reading column
    NotFound.tsx          the 404 reel (room names roll and land on "404")
    Roll.tsx              rolling label + close icon
    drawers/              Drawer shell, StoryDrawer (About), EnquiryDrawer, MenuDrawer (phones)
  content/site.ts         ALL copy, images, contact details, enquiry reasons, 404 rooms
  content/legal.tsx       Privacy policy and Terms of use text, one entry per section
  lib/
    ui.tsx                UI context: drawers, enquiry reason, loader state, Lenis, section scrolling
    motion.ts             easings, breakpoints, hero→nav link
    useCentreActive.ts    touch replacement for hover (middle-of-screen item is active)
  styles/                 one file per section + responsive.css (breakpoints)
public/images/
  projects/               client photographs (names follow the client's numbering)
  placeholders/           stock references — NOT licensed, replace before launch
  testimonials/           placeholder portraits and films — replace with real clients
  brand/                  monogram (charcoal) and the monogram mask
```

Every component starts with a comment describing its behaviour and timings. Start there.

## Breakpoints

Mobile-first overrides live in `src/styles/responsive.css`; the same numbers are in `lib/motion.ts` (`BP`).

| Name | Range | Figma frame | Gutter `--g` | Notes |
|---|---|---|---|---|
| Desktop | ≥ 1680 | 1920 | 32 | Type reaches its `clamp()` maximums |
| Laptop | 1200–1679 | 1440 | 24 | **Designed size**; all `clamp()` values are tuned here |
| Tablet | 768–1199 | 834 | 24 | Offerings image-left/text-right; testimonials and invitation stack |
| Mobile | ≤ 767 | 390 | 16 | Menu drawer, hero 27.5vw, single-column footer, 4-line headline, full-width drawers |

Two further switches are not width-based:

- **Portrait** (`isPortrait()`: phones, or width/height < 0.85): the hero name parts top/bottom instead of left/right, and the hero frame is narrower.
- **Touch** (`(hover: none)`): hover reveals become "in view" reveals. Each service row shows an Enquire link and the row nearest the middle of the screen is active. Offerings come into colour the same way. The hero's clear patch drifts on its own. The orb doesn't chase the cursor.

## Tokens

CSS custom properties in `styles/base.css`, mirrored as Figma variables ("Beyond Spaces / Colour", "Beyond Spaces / Layout").

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F5F1EE` | Ivory page |
| `--ink` | `#292621` | Charcoal text, rules, buttons |
| `--stone` | `#77726D` | Labels |
| `--mute` | `#B5AEA6` | Unlit / inactive text |
| `--grey` | `#DAD6D0` | Footer, image placeholders |
| `--line` | `rgba(41,38,33,.2)` | Hairlines |
| `--g` | 32 / 24 / 24 / 16 | Gutter per breakpoint |
| `--ez` | `cubic-bezier(.7,0,.2,1)` | Movement |
| `--out` | `cubic-bezier(.2,.75,.1,1)` | Settling |

Fonts: `--f-display` Bodoni Moda (weight 500, optical size set per use with `font-variation-settings`), `--f-serif` Cormorant Garamond Light, `--f-sans` Montserrat. **No italics anywhere.**

## How the page works

- **Loader** (`Hero.tsx`): the counter runs 000→100 over 2.6s while rooms flick inside the monogram (CSS mask). Then the mask grows past the screen over 1.7s and `body.open` is set. Scrolling is locked until then (`UIProvider`).
- **Hero scroll story**: the 430vh track (380vh on phones) with a sticky stage drives one `prog` value (0–1), eased each frame:
  - 0–.30: the room closes into a frame.
  - .04–.36: the name gathers in the centre.
  - .46–.72: the words part.
  - .58–.82: the About line lights word by word.

  The nav reads `heroMotion` to ride up and dock.
- **Selected Work**: a WebGL stage only as tall as its content. Scrolling passes it by; only a drag (with inertia) moves the row, looping endlessly on desktop and tablets, first to last on phones. Click a photograph to centre it. The shaders are commented in `WorkGallery.tsx`. Without WebGL it falls back to a grid (`.nogl`).
- **Drawers**: About, Enquire, and Menu (phones). They slide from the right over a blurred shade and the page behind never moves (Lenis stops). Opening a second drawer closes the first, then slides the next in. Focus moves in and returns to the opener; Escape closes.
- **Enquiry**: every Enquire link calls `enquire(reason)`, which prefills the reason and sets the drawer title (`enquiryReasons` in `content/site.ts`).
- **Reduced motion**: with `prefers-reduced-motion`, there's no loader, no smooth scroll, and the scroll story jumps instead of easing.

## Content

Edit `src/content/site.ts` only. Components never hard-code copy. To add a project to the gallery, add an
entry to `work` with an image in `public/images/projects/`.

Image guidance: WebP, longest side 1600–2000px (hero 3600px), quality ~84. The site uses plain `<img>`
because several images are masked, scaled or absolutely placed by the motion code. If you move some to
`next/image`, keep the class names and check the hero, the lens and the gallery texture loader.

**After adding or replacing a photograph, run `node scripts/generate-responsive-images.mjs`.** It writes
smaller copies to `public/images/sized/` and lists them in `src/content/image-sizes.json`; `img()` in
`src/lib/img.ts` turns that into `srcset`/`sizes`, so small frames (monogram lenses, the invitation
capsule, the hover photo) and small screens download only the pixels they show. An image the script
hasn't seen just has no `srcset` and still works.

## Search and sharing

- `src/lib/seo.ts`: the public address (`SITE_URL`), per-page title, description, canonical URL, Open Graph and Twitter tags.
- **Indexing follows the address.** With `SITE_URL` on `*.vercel.app` or `localhost`, every page says `noindex` and robots.txt lists no sitemap. Set `SITE_URL` to the client's domain at launch and the site becomes indexable. `ALLOW_INDEXING=true|false` overrides this.
- `app/robots.ts`, `app/sitemap.ts` (add new pages to the sitemap), and schema.org JSON-LD for the studio in `app/page.tsx`. That JSON-LD reads `contact` from `site.ts`, so the phone, email and social links appear there once they are filled in.
- Share image `app/opengraph-image.jpg` and `public/images/brand/apple-touch-icon.png`: `node scripts/generate-og-image.mjs` (needs Chrome or Edge installed).

## Privacy, Terms and 404

- `/privacy` and `/terms` share `LegalPage`. The text lives in `src/content/legal.tsx`; each section has an `id` (used by the contents list), a `title` and a `body`. Facts only the studio can supply are marked with `<Ph>` (grey highlight): legal entity name, registered address, grievance officer, hosting and email providers, city for jurisdiction. Search for `<Ph>` and replace every one.
- The text follows India's DPDP Act 2023 and the IT (SPDI) Rules 2011 and is written plainly. It is not legal advice: **have a lawyer review both pages before launch.**
- The enquiry form carries a short notice under the fields, linking to the privacy policy (opens in a new tab). The policy names Google reCAPTCHA, which runs on the form.
- Links from the inner pages to home sections (`/#services` etc.) skip the loader and scroll to the section.
- 404 (`NotFound.tsx`): the names in `notFound.rooms` (in `site.ts`) roll three times in 3.4s and land on "404"; the monogram shows each room's photograph and empties at the end; the message rises in as the reel settles. Hovering the empty monogram looks through the rooms again (pointer devices). Reduced motion opens on the final state.

## Enquiry form

`POST /api/enquiry` validates and logs the payload: reason, name, email, phone, city, message.
**To do before launch:**

1. Deliver it, for example email to the studio via Resend, Postmark or SES, and/or a CRM. Keys go in `.env.local` (see `.env.example`).
2. Add spam protection: a honeypot field, a rate limit or Cloudflare Turnstile.
3. Decide on the confirmation email to the client, if any.

## Before launch

- [ ] Replace `public/images/placeholders/*` (unlicensed stock from cosmos.so) with licensed or client images.
- [ ] Replace testimonial portraits, films and words with real clients (they are placeholders).
- [ ] Instagram link (`contact` in `site.ts`).
- [ ] Hook up the enquiry form (above).
- [ ] Replace every `<Ph>` placeholder in `content/legal.tsx` and have a lawyer review Privacy and Terms.
- [ ] Set `SITE_URL` to the real domain (this switches indexing on), then verify it in Google Search Console and submit `/sitemap.xml`.
- [ ] Analytics; a city in the page title/description for local search.
- [ ] Test on real iOS Safari and Android Chrome. This build has been checked in Chromium at 1920, 1440, 834 and 390.

## Notes for QA

- `NEXT_PUBLIC_QA=1` exposes `window.__bs.lenis` so scripts can drive the smooth scroll. Leave it unset in production.
- CSS masks use both `mask-*` and `-webkit-mask-*`; heights use `100svh` on phones to avoid toolbar jumps.
- WebGL pixel ratio is capped at 1.75 and three.js loads only on the client, on demand.
