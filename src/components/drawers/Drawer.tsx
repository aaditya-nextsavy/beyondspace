"use client";
/**
 * Drawer shell. Drawers slide in from the right over a blurred shade; the page behind does not move
 * (smooth scroll stops while one is open). Contents marked .dr rise in one after another.
 * Opening a drawer while another is open closes the first, then slides the next in (see lib/ui.tsx).
 * Focus moves into the drawer and returns to what opened it.
 */
import { useEffect, useRef } from "react";
import { contact } from "@/content/site";
import { type DrawerId, useUI } from "@/lib/ui";
import { CloseIcon, Roll } from "../Roll";

type Props = {
  id: DrawerId;
  label: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
  /** contact line at the bottom (Enquire and Menu drawers) */
  withContact?: boolean;
};

export default function Drawer({ id, label, className = "", bodyClassName = "", children, withContact }: Props) {
  const { drawer, closeDrawer } = useUI();
  const on = drawer === id;
  const ref = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const drawerNow = useRef(drawer);
  drawerNow.current = drawer;

  useEffect(() => {
    const d = ref.current!;
    const items = [...d.querySelectorAll<HTMLElement>(".dr")];
    if (on) {
      opener.current = opener.current ?? (document.activeElement as HTMLElement | null);
      items.forEach((e, i) => (e.style.transitionDelay = `${0.35 + i * 0.08}s`));
      d.querySelector(".dbody")!.scrollTop = 0;
      d.scrollTop = 0; // on phones the enquiry drawer scrolls as a whole (responsive.css)
      const t = setTimeout(() => d.focus({ preventScroll: true }), 400);
      return () => clearTimeout(t);
    }
    items.forEach((e) => (e.style.transitionDelay = "0s"));
    // only hand focus back when no other drawer is taking over
    const t = setTimeout(() => {
      if (drawerNow.current === null && opener.current) opener.current.focus({ preventScroll: true });
      opener.current = null;
    }, 0);
    return () => clearTimeout(t);
  }, [on]);

  return (
    <aside
      ref={ref}
      id={id}
      className={`drawer ${className}${on ? " on" : ""}`}
      tabIndex={-1}
      aria-label={label}
      aria-hidden={!on}
      inert={!on}
      data-lenis-prevent
    >
      <div className="dbar">
        <span>{label}</span>
        <button className="x" type="button" onClick={closeDrawer}>
          <Roll>Close</Roll> <CloseIcon />
        </button>
      </div>
      <div className={`dbody ${bodyClassName}`} data-lenis-prevent>
        {children}
      </div>
      {withContact && (
        <div className="dfoot tag">
          <a href={`mailto:${contact.email}`}>
            <Roll>{contact.email}</Roll>
          </a>
          <a href={contact.whatsapp} target="_blank" rel="noopener">
            <Roll>{`WhatsApp ${contact.phoneDisplay}`}</Roll>
          </a>
        </div>
      )}
    </aside>
  );
}

/** The blurred shade behind an open drawer; clicking it closes the drawer. */
export function Shade() {
  const { closeDrawer } = useUI();
  return <div className="shade" aria-hidden="true" onClick={closeDrawer} />;
}
