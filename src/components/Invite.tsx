"use client";
/**
 * Closing invitation. The headline rises in line by line when the section comes into view;
 * a small capsule inside it turns through rooms (and widens on hover). Routes on the left,
 * the orb in the middle (it leans toward the cursor), direct contact on the right.
 * Tablet: the orb above, routes and contact side by side. Phone: one column, the headline on four lines.
 */
import { useEffect, useRef, useState } from "react";
import { contact, invite } from "@/content/site";
import { useUI } from "@/lib/ui";
import { isTouch } from "@/lib/motion";
import { img } from "@/lib/img";

export default function Invite() {
  const { enquire } = useUI();
  const sec = useRef<HTMLElement>(null);
  const orb = useRef<HTMLButtonElement>(null);
  const [inView, setInView] = useState(false);
  const [cap, setCap] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setInView(true)), {
      threshold: 0.25,
    });
    io.observe(sec.current!);
    const t = setInterval(() => setCap((c) => (c + 1) % invite.capsuleImages.length), 1300);
    return () => {
      io.disconnect();
      clearInterval(t);
    };
  }, []);

  // the orb leans toward a nearby cursor
  useEffect(() => {
    if (isTouch()) return;
    const S = sec.current!,
      O = orb.current!;
    let ox = 0,
      oy = 0,
      tx = 0,
      ty = 0,
      id = 0;
    const onMove = (e: PointerEvent) => {
      const r = O.getBoundingClientRect(),
        dx = e.clientX - (r.left + r.width / 2),
        dy = e.clientY - (r.top + r.height / 2),
        d = Math.hypot(dx, dy);
      const pull = d < 260 ? 1 - d / 260 : 0;
      tx = dx * 0.35 * pull;
      ty = dy * 0.35 * pull;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    const loop = () => {
      ox += (tx - ox) * 0.12;
      oy += (ty - oy) * 0.12;
      O.style.transform = `translate3d(${ox}px,${oy}px,0)`;
      id = requestAnimationFrame(loop);
    };
    S.addEventListener("pointermove", onMove);
    S.addEventListener("pointerleave", onLeave);
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      S.removeEventListener("pointermove", onMove);
      S.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section className={`invite${inView ? " in" : ""}`} aria-label="Start an enquiry" ref={sec}>
      <h2 className="iv" aria-label="Every space begins with a conversation.">
        <span className="ln" aria-hidden="true">
          <span>Every space</span>
        </span>
        <span className="ln" aria-hidden="true">
          <span>
            begins{" "}
            <span className="cap">
              {invite.capsuleImages.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  className={i === cap ? "on" : undefined}
                  {...img(src, "(max-width: 767px) 31vw, min(330px, max(124px, 19vw))")}
                  alt=""
                  loading="lazy"
                />
              ))}
            </span>
            <span className="wa"> with a</span>
          </span>
        </span>
        {/* phones only: "with a" on its own line */}
        <span className="ln lm" aria-hidden="true">
          <span>with a</span>
        </span>
        <span className="ln" aria-hidden="true">
          <span>conversation.</span>
        </span>
      </h2>
      <div className="ivrow">
        <div className="routes">
          {invite.routes.map((r) => (
            <button key={r.label} className="rt" type="button" onClick={() => enquire(r.reason)}>
              {r.label}
              <i />
            </button>
          ))}
        </div>
        <button className="orb" type="button" ref={orb} onClick={() => enquire("General Enquiry")}>
          <span>
            Start an
            <br />
            enquiry
          </span>
        </button>
        <div className="direct">
          <span className="ivh">Or write directly</span>
          <a className="rt" href={`mailto:${contact.email}`}>
            <small>Email</small>
            <span className="rv">{contact.email}</span>
          </a>
          <a className="rt" href={contact.whatsapp} target="_blank" rel="noopener">
            <small>WhatsApp</small>
            <span className="rv">{contact.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
