import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { recaptchaSiteKey } from "@/lib/server/recaptcha";
import LegalPage from "@/components/LegalPage";
import { terms } from "@/content/legal";

export const metadata: Metadata = { title: "Terms of use · Beyond Spaces" };

export default function Terms() {
  return (
    <Shell recaptchaSiteKey={recaptchaSiteKey()}>
      <LegalPage title="Terms of use" sections={terms} />
    </Shell>
  );
}
