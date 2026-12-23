"use client";
/**
 * Page order: loader + hero → Selected Work → services & offerings → testimonials → invitation → footer.
 * Drawers, the shade and the nav sit outside .page so a drawer never moves the page behind it.
 */
import { UIProvider } from "@/lib/ui";
import Nav from "./Nav";
import Hero from "./Hero";
import WorkGallery from "./WorkGallery";
import Services from "./Services";
import Testimonials from "./Testimonials";
import Invite from "./Invite";
import Footer from "./Footer";
import { Shade } from "./drawers/Drawer";
import StoryDrawer from "./drawers/StoryDrawer";
import EnquiryDrawer from "./drawers/EnquiryDrawer";
import MenuDrawer from "./drawers/MenuDrawer";

export default function Site({ recaptchaSiteKey }: { recaptchaSiteKey: string }) {
  return (
    <UIProvider>
      <Nav />
      <div className="page">
        <main>
          <Hero />
          <WorkGallery />
          <Services />
          <Testimonials />
          <Invite />
          <Footer />
        </main>
      </div>
      <Shade />
      <MenuDrawer />
      <StoryDrawer />
      <EnquiryDrawer recaptchaSiteKey={recaptchaSiteKey} />
    </UIProvider>
  );
}
