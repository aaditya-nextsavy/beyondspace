"use client";
/**
 * Services and offerings: one ledger in two parts.
 * Desktop: hovering a service dims the others and a photograph follows the cursor (.peek);
 * hovering an offering card brings its photograph into colour.
 * Touch: each service row carries a thumbnail; the row / card in the middle of the screen is active.
 * Every row and card opens the enquiry drawer with its reason prefilled.
 */
import { useEffect, useRef, useState } from "react";
import { offerings, services } from "@/content/site";
import { useUI } from "@/lib/ui";
import { useCentreActive } from "@/lib/useCentreActive";

const CENTRE = [".slist li", ".ex"];

export default function Services() {
  const { enquire } = useUI();
  const peek = useRef<HTMLDivElement>(null);
  const [peekOn, setPeekOn] = useState(false);
  const [peekImg, setPeekImg] = useState<string | null>(null);
  useCentreActive(CENTRE);

  // the photograph eases after the cursor
  useEffect(() => {
    const P = peek.current!;
    let px = 0,
      py = 0,
      tx = 0,
      ty = 0,
      id = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const loop = () => {
      px += (tx - px) * 0.14;
      py += (ty - py) * 0.14;
      P.style.left = `${px}px`;
      P.style.top = `${py}px`;
      id = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", onMove);
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section className="svc" id="services" aria-label="Services and offerings">
      <div className="svh">
        <span className="tag">(Services)</span>
      </div>
      <ol className="slist">
        {services.map((s) => (
          <li key={s.name}>
            <button
              type="button"
              onClick={() => enquire(s.reason)}
              onMouseEnter={() => {
                setPeekImg(s.image);
                setPeekOn(true);
              }}
              onMouseLeave={() => setPeekOn(false)}
            >
              <span className="s">{s.name}</span>
              <span className="go lk">Enquire</span>
              <span className="th" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt="" loading="lazy" />
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="sbreak" id="offerings">
        <span className="tag">(Offerings)</span>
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
              <img src={o.image} alt={o.alt} loading="lazy" />
            </div>
            <h3>{o.title}</h3>
            <p>{o.body}</p>
            <span className="lk">{o.link}</span>
          </a>
        ))}
      </div>

      <div className={`peek${peekOn ? " on" : ""}`} ref={peek} aria-hidden="true">
        {services.map((s) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={s.name} className={peekImg === s.image ? "on" : undefined} src={s.image} alt="" />
        ))}
      </div>
    </section>
  );
}
