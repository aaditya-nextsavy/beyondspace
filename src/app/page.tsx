import Site from "@/components/Site";
import { recaptchaSiteKey } from "@/lib/server/recaptcha";

export default function Home() {
  return <Site recaptchaSiteKey={recaptchaSiteKey()} />;
}
