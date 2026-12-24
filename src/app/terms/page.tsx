import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Shell from "@/components/Shell";
import { recaptchaSiteKey } from "@/lib/server/recaptcha";
import LegalPage from "@/components/LegalPage";
import { terms } from "@/content/legal";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use · Beyond Spaces",
  description: "The terms that apply when you use the Beyond Spaces website.",
  path: "/terms",
});

export default function Terms() {
  return (
    <Shell recaptchaSiteKey={recaptchaSiteKey()}>
      <LegalPage title="Terms of use" sections={terms} />
    </Shell>
  );
}
