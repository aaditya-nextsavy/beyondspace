"use client";
/**
 * The menu sits on one hairline. It starts across the middle of the hero, rides up
 * with the first scroll and docks at the top, where the monogram slides in beside "Home".
 * A backing (.hdbg) fades in once the hero has closed into its frame; over the footer it
 * goes away, except on phones where the footer is taller than the screen (then it turns grey).
 * Phones show the mark, Enquire and Menu only.
 */
import { useEffect, useRef } from "react";
import { sections } from "@/content/site";
import { useUI } from "@/lib/ui";
import { clamp, ease, heroMotion } from "@/lib/motion";
import { Roll } from "./Roll";

/** `docked`: other pages (privacy, terms, 404) show the menu docked at the top from the start. */
export default function Nav({ docked = false }: { docked?: boolean }) {
  const { enquire, openDrawer, scrollToSection, goHome } = useUI();
  const rule = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const R = rule.current!,
      B = bg.current!,
      root = document.documentElement;
    let id = 0;
    const loop = () => {
      const { prog, a } = heroMotion;
      const dk = docked ? 1 : ease(clamp(prog * 3.2)),
        ry = (innerHeight / 2 - 30) * (1 - dk) + 18 * dk;
      R.style.transform = `translate3d(0,${ry}px,0)`;
      R.classList.toggle("docked", dk > 0.98);
      R.style.setProperty("--ns", (1 - 0.18 * dk).toFixed(4));
      if (dk > 0.98) {
        const mf = document.querySelector<HTMLElement>(".mfoot");
        const hh = ry + R.offsetHeight;
        const ft = !!mf && mf.getBoundingClientRect().top <= hh;
        const tall = !!mf && mf.offsetHeight > innerHeight + 2;
        root.style.setProperty("--hh", `${hh}px`);
        B.classList.toggle("on", (docked || a > 0.6) && (!ft || tall));
        B.classList.toggle("ft", ft && tall);
      } else B.classList.remove("on");
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [docked]);

  return (
    <>
      <div className="hdbg" ref={bg} aria-hidden="true" />
      <nav className="rule" ref={rule} aria-label="Primary">
        <a
          className="home"
          href="#top"
          aria-label="Beyond Spaces home"
          onClick={(e) => {
            e.preventDefault();
            goHome();
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/mono-charcoal.svg" alt="" />
          <Roll>Home</Roll>
        </a>
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(s.id);
            }}
          >
            <Roll>{s.label}</Roll>
          </a>
        ))}
        <a
          className="enq"
          href="#enquire"
          onClick={(e) => {
            e.preventDefault();
            enquire("General Enquiry");
          }}
        >
          <Roll>Enquire</Roll>
        </a>
        <a
          className="mnu"
          href="#menu"
          aria-controls="menu"
          onClick={(e) => {
            e.preventDefault();
            openDrawer("menu");
          }}
        >
          <Roll>Menu</Roll>
        </a>
      </nav>
    </>
  );
}
