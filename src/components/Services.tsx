"use client";
/**
 * Services and offerings: one ledger in two parts.
 * Wide screens with a pointer: hovering a service dims the others, its photograph opens at the end of
 * the row, and the cursor becomes a charcoal disc that says Enquire (.ecur, the same disc as Play in
 * the testimonials). Narrower or touch screens: no photographs, every row carries an Enquire link.
 * Hovering an offering card brings its photograph into colour. On touch, the row / card in the middle
 * of the screen is active. Every row and card opens the enquiry drawer with its reason prefilled.
 */
import { useEffect, useRef } from "react";
import { offerings, services } from "@/content/site";
import { useUI } from "@/lib/ui";
import { useCentreActive } from "@/lib/useCentreActive";
import { coverScale, img } from "@/lib/img";

const CENTRE = [".slist li", ".ex"];
const WIDE = "(min-width: 1280px) and (hover: hover)"; // keep in step with responsive.css
// a 4:5 frame, clamp(160px, 12.5vw, 240px) wide, drawn at up to 1.14 while it opens
const thumbSizes = (src: string) => {
  const k = 1.14 * coverScale(src, 0.8);
  return `clamp(${Math.ceil(160 * k)}px, ${Math.ceil(12.5 * k)}vw, ${Math.ceil(240 * k)}px)`;
};

export default function Services() {
  const { enquire } = useUI();
  const list = useRef<HTMLOListElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  useCentreActive(CENTRE);

  // the Enquire disc eases after the cursor while it is over the list
  useEffect(() => {
    const L = list.current!,
      D = disc.current!,
      wide = matchMedia(WIDE);
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      id = 0,
      stopT: ReturnType<typeof setTimeout> | undefined;
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      D.style.transform = `translate3d(${x}px,${y}px,0)`;
      id = requestAnimationFrame(loop);
    };
    const show = (e: PointerEvent) => {
      if (!wide.matches) return;
      clearTimeout(stopT);
      x = tx = e.clientX;
      y = ty = e.clientY;
      D.classList.add("on");
      if (!id) loop();
    };
    const hide = () => {
      D.classList.remove("on");
      clearTimeout(stopT);
      // keep following until it has faded out
      stopT = setTimeout(() => {
        cancelAnimationFrame(id);
        id = 0;
      }, 600);
    };
    const onMove = (e: PointerEvent) => {
      // back over the list after a drawer closed on top of it
      if (!D.classList.contains("on")) return show(e);
      tx = e.clientX;
      ty = e.clientY;
    };
    const onDown = () => D.classList.add("down");
    const onUp = () => D.classList.remove("down");
    L.addEventListener("pointerenter", show);
    L.addEventListener("pointermove", onMove);
    L.addEventListener("pointerleave", hide);
    L.addEventListener("pointerdown", onDown);
    L.addEventListener("click", hide); // the enquiry drawer opens
    addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(stopT);
      L.removeEventListener("pointerenter", show);
      L.removeEventListener("pointermove", onMove);
      L.removeEventListener("pointerleave", hide);
      L.removeEventListener("pointerdown", onDown);
      L.removeEventListener("click", hide);
      removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <section className="svc" id="services" aria-label="Services and offerings">
      <div className="svh">
        <span className="tag">(Services)</span>
      </div>
      <ol className="slist" ref={list}>
        {services.map((s) => (
          <li key={s.name}>
            <button type="button" onClick={() => enquire(s.reason)}>
              <span className="s">{s.name}</span>
              <span className="d">{s.body}</span>
              <span className="go lk">Enquire</span>
              <span className="th" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...img(s.image, thumbSizes(s.image))} alt="" loading="lazy" />
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="sbreak" id="offerings">
        <span className="tag">(Beyond design)</span>
      </div>
      <div className="extras">
        {offerings.map((o) => (
          <a
            key={o.title}
            className="ex"
            href="#enquire"
            onClick={(e) => {
              e.preventDefault();
              enquire(o.reason);
            }}
          >
            <div className="fig">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...img(o.image, "(max-width: 1199px) 100vw, 36vw")} alt={o.alt} loading="lazy" />
            </div>
            <h3>{o.title}</h3>
            <p>{o.body}</p>
            <span className="lk">{o.link}</span>
          </a>
        ))}
      </div>

      <div className="ecur" ref={disc} aria-hidden="true">
        Enquire
      </div>
    </section>
  );
}
