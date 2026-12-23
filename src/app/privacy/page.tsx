import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { recaptchaSiteKey } from "@/lib/server/recaptcha";
import LegalPage from "@/components/LegalPage";
import { privacy } from "@/content/legal";

export const metadata: Metadata = { title: "Privacy policy · Beyond Spaces" };

export default function Privacy() {
  return (
    <Shell recaptchaSiteKey={recaptchaSiteKey()}>
      <LegalPage title="Privacy policy" sections={privacy} />
    </Shell>
  );
}
