"use client";
import { useEffect } from "react";
import { isTouch } from "./motion";

/**
 * Touch screens have no hover. In a group of elements, the one nearest the middle of the screen
 * gets the class "act", so services light up and offerings come into colour as you scroll.
 */
export function useCentreActive(selectors: string[]) {
  useEffect(() => {
    if (!isTouch()) return;
    const groups = selectors.map((s) => [...document.querySelectorAll<HTMLElement>(s)]);
    const update = () => {
      const c = innerHeight * 0.5;
      groups.forEach((g) => {
        let best: HTMLElement | null = null,
          bd = innerHeight * 0.32;
        g.forEach((el) => {
          const r = el.getBoundingClientRect(),
            d = Math.abs(r.top + r.height / 2 - c);
          if (d < bd) {
            bd = d;
            best = el;
          }
        });
        g.forEach((el) => el.classList.toggle("act", el === best));
      });
    };
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          update();
        });
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => removeEventListener("scroll", onScroll);
  }, [selectors]);
}
