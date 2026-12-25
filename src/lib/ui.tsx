"use client";
/**
 * Site-wide UI state: which drawer is open, the enquiry reason, the loader state,
 * and Lenis smooth scrolling. Every component talks to drawers and scrolling through this.
 */
import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { EnquiryReason, SectionId } from "@/content/site";
import { prefersReducedMotion } from "./motion";

export type DrawerId = "story" | "enquire" | "menu";

type UI = {
  drawer: DrawerId | null;
  openDrawer: (id: DrawerId) => void;
  closeDrawer: () => void;
  reason: EnquiryReason;
  setReason: (r: EnquiryReason) => void;
  /** opens the enquiry drawer with the reason prefilled (every "Enquire" link uses this) */
  enquire: (r?: EnquiryReason) => void;
  /** true once the loader has opened onto the page */
  opened: boolean;
  setOpened: (v: boolean) => void;
  scrollToSection: (id: SectionId) => void;
  /** the home page: scrolls to the top there, loads it from anywhere else */
  goHome: () => void;
  lenis: React.RefObject<Lenis | null>;
  /** bumps each time an enquiry is opened, so the form can reset a sent state */
  enquiryKey: number;
};

const Ctx = createContext<UI | null>(null);
export const useUI = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useUI must be used inside <UIProvider>");
  return v;
};

const SWAP_MS = 650; // closing one drawer before the next slides in

/** slow start, steady middle, soft landing: section jumps glide rather than flick */
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** `intro`: the home page opens with the loader; other pages (privacy, terms, 404) start open. */
export function UIProvider({ children, intro = true }: { children: React.ReactNode; intro?: boolean }) {
  const [drawer, setDrawer] = useState<DrawerId | null>(null);
  const [reason, setReason] = useState<EnquiryReason>("General Enquiry");
  const [opened, setOpened] = useState(!intro);
  const [enquiryKey, setEnquiryKey] = useState(0);
  const lenis = useRef<Lenis | null>(null);
  const drawerRef = useRef(drawer);
  drawerRef.current = drawer;
  const swapT = useRef<ReturnType<typeof setTimeout> | null>(null);

  // smooth scroll
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const l = new Lenis({ lerp: 0.07, wheelMultiplier: 0.85 });
    lenis.current = l;
    // QA builds only (NEXT_PUBLIC_QA=1): lets screenshot scripts drive the smooth scroll
    if (process.env.NEXT_PUBLIC_QA === "1") (window as unknown as { __bs: unknown }).__bs = { lenis: l };
    let id = 0;
    const raf = (t: number) => {
      l.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // the page stays still while the loader runs or a drawer is open
  useEffect(() => {
    const l = lenis.current;
    const locked = !opened || drawer !== null;
    if (l) locked ? l.stop() : l.start();
    // no loader this session ("seen", app/layout.tsx): don't lock, or a phone may lose its place on refresh
    const html = document.documentElement;
    html.style.overflow = !opened && !html.classList.contains("seen") ? "hidden" : "";
    document.body.classList.toggle("drawn", drawer !== null);
  }, [opened, drawer]);

  const openDrawer = useCallback((id: DrawerId) => {
    if (swapT.current) clearTimeout(swapT.current);
    const current = drawerRef.current;
    if (current === id) return;
    if (current) {
      setDrawer(null);
      document.body.classList.add("drawn"); // keep the shade up during the swap
      swapT.current = setTimeout(() => setDrawer(id), SWAP_MS);
    } else setDrawer(id);
  }, []);
  const closeDrawer = useCallback(() => {
    if (swapT.current) clearTimeout(swapT.current);
    setDrawer(null);
  }, []);
  const enquire = useCallback(
    (r: EnquiryReason = "General Enquiry") => {
      setReason(r);
      setEnquiryKey((k) => k + 1);
      openDrawer("enquire");
    },
    [openDrawer],
  );

  const scrollToSection = useCallback((id: SectionId) => {
    // Lenis' default easing is expo-out: ~90% of the distance lands in the first instant,
    // which reads as a flick. Ease in and out instead, and give longer trips more time.
    const go = (y: number) => {
      const l = lenis.current;
      if (!l) return scrollTo({ top: y, behavior: "smooth" });
      const screens = Math.abs(y - l.scroll) / innerHeight;
      const duration = Math.min(3.2, Math.max(1.1, 0.9 + Math.sqrt(screens) * 0.55));
      l.scrollTo(y, { duration, easing: easeInOutCubic });
    };
    const track = document.getElementById("top");
    if (id === "top") return go(0);
    // on another page, home sections are a page load away
    if (!track) return void location.assign(`/#${id}`);
    if (id === "studio" && track) return go(track.offsetTop + (track.offsetHeight - innerHeight) * 0.95);
    if (id === "work") {
      const w = document.querySelector<HTMLElement>(".wtrack");
      if (w) return go(w.getBoundingClientRect().top + scrollY);
    }
    const el = document.getElementById(id);
    if (el) go(el.getBoundingClientRect().top + scrollY - 90);
  }, []);

  // the home page itself, from anywhere
  const goHome = useCallback(() => {
    if (document.getElementById("top")) scrollToSection("top");
    else location.assign("/");
  }, [scrollToSection]);

  // arriving on the home page with a section in the address (from another page): go there once it opens
  useEffect(() => {
    if (!opened || !intro) return;
    const id = location.hash.slice(1) as SectionId;
    if (id) setTimeout(() => scrollToSection(id), 80);
  }, [opened, intro, scrollToSection]);

  // closing a drawer and then jumping: wait for the page to unlock
  const scrollAfterClose = useCallback(
    (id: SectionId) => {
      if (drawerRef.current) {
        closeDrawer();
        setTimeout(() => scrollToSection(id), 60);
      } else scrollToSection(id);
    },
    [closeDrawer, scrollToSection],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector(".lightbox.on")) closeDrawer();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [closeDrawer]);

  const value = useMemo<UI>(
    () => ({
      drawer,
      openDrawer,
      closeDrawer,
      reason,
      setReason,
      enquire,
      opened,
      setOpened,
      scrollToSection: scrollAfterClose,
      goHome,
      lenis,
      enquiryKey,
    }),
    [drawer, openDrawer, closeDrawer, reason, enquire, opened, scrollAfterClose, goHome, enquiryKey],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
