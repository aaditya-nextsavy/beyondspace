import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { recaptchaSiteKey } from "@/lib/server/recaptcha";
import NotFound from "@/components/NotFound";

export const metadata: Metadata = { title: "Page not found · Beyond Spaces" };

/** Every unknown address renders this, with a 404 status. No footer: the page is one screen. */
export default function NotFoundPage() {
  return (
    <Shell footer={false} recaptchaSiteKey={recaptchaSiteKey()}>
      <NotFound />
    </Shell>
  );
}
