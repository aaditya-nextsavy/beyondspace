import type { Metadata } from "next";
import Site from "@/components/Site";
import { contact } from "@/content/site";
import { recaptchaSiteKey } from "@/lib/server/recaptcha";
import { defaultDescription, pageMetadata, siteName, siteOrigin } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ path: "/" });

/**
 * Structured data (schema.org JSON-LD) so search engines know this is a design studio and who runs
 * it. Built from content/site.ts: once the client's address, phone, email and social links are in
 * there, this picks them up. Social links still set to "#" are left out.
 */
function businessJsonLd() {
  const url = siteOrigin().href;
  const abs = (p: string) => new URL(p, url).href;
  const sameAs = Object.values(contact.social).filter((s) => /^https?:\/\//.test(s));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HomeAndConstructionBusiness",
        "@id": `${url}#studio`,
        name: siteName,
        description: defaultDescription,
        url,
        logo: abs("/images/brand/apple-touch-icon.png"),
        image: abs("/opengraph-image.jpg"),
        email: contact.email,
        telephone: contact.phoneHref.replace(/^tel:/, ""),
        address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "IN" },
        founder: { "@type": "Person", name: "Krupa Shah", jobTitle: "Founder" },
        ...(sameAs.length && { sameAs }),
      },
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: siteName,
        url,
        publisher: { "@id": `${url}#studio` },
        inLanguage: "en-IN",
      },
    ],
  };
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // "<" escaped so the JSON can never close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd()).replace(/</g, "\\u003c") }}
      />
      <Site recaptchaSiteKey={recaptchaSiteKey()} />
    </>
  );
}
