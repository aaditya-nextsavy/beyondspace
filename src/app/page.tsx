import Site from "@/components/Site";

export default function Home() {
  // The reCAPTCHA site key is public by design; it has no NEXT_PUBLIC_ prefix, so the server hands it to the page.
  return <Site recaptchaSiteKey={process.env.NEXT_RECAPTCHA_SITE_KEY ?? ""} />;
}
