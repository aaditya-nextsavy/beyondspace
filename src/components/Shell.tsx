"use client";
/**
 * Frame for every page other than home (privacy, terms, 404): the menu is docked from the start,
 * there is no loader, and the drawers work as on the home page.
 */
import { useEffect } from "react";
import { UIProvider } from "@/lib/ui";
import Nav from "./Nav";
import Footer from "./Footer";
import { Shade } from "./drawers/Drawer";
import StoryDrawer from "./drawers/StoryDrawer";
import EnquiryDrawer from "./drawers/EnquiryDrawer";
import MenuDrawer from "./drawers/MenuDrawer";

export default function Shell({
  children,
  footer = true,
  recaptchaSiteKey,
}: {
  children: React.ReactNode;
  footer?: boolean;
  recaptchaSiteKey: string;
}) {
  useEffect(() => {
    document.body.classList.add("open", "sub");
    return () => document.body.classList.remove("sub");
  }, []);
  return (
    <UIProvider intro={false}>
      <Nav docked />
      <div className="page">
        <main>{children}</main>
        {footer && <Footer />}
      </div>
      <Shade />
      <MenuDrawer />
      <StoryDrawer />
      <EnquiryDrawer recaptchaSiteKey={recaptchaSiteKey} />
    </UIProvider>
  );
}
