import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Shell from "@/components/Shell";
import { recaptchaSiteKey } from "@/lib/server/recaptcha";
import LegalPage from "@/components/LegalPage";
import { privacy } from "@/content/legal";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy · Beyond Spaces",
  description: "How Beyond Spaces collects, uses and protects the information you share through this website.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <Shell recaptchaSiteKey={recaptchaSiteKey()}>
      <LegalPage title="Privacy policy" sections={privacy} />
    </Shell>
  );
}
