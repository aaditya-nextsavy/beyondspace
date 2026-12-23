"use client";
/**
 * 404. The names of the studio's rooms roll through a band (between two light hairlines) while the
 * monogram shows each room; the reel slows and comes to rest on "404", the monogram empties, and the
 * message rises in as it settles. The name in the band is full charcoal; the others fade with distance,
 * with a light motion blur only while the reel moves fast. Hovering the empty monogram looks again.
 * Reduced motion: the page opens on its final state.
 */
import { useEffect, useRef } from "react";
import { notFound } from "@/content/site";
import { useUI } from "@/lib/ui";
import { isTouch, prefersReducedMotion } from "@/lib/motion";

const ROLL_MS = 3400;
const START_MS = 600;
const SAY_AT = 0.86; // the message begins as the reel settles, not after it stops
const names = [...Array.from({ length: notFound.rounds }, () => notFound.rooms.map((r) => r.name)).flat(), "404"];
const eio5 = (x: number) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2);

export default function NotFound() {
  const { enquire } = useUI();
  const sec = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const S = sec.current!,
      Lst = list.current!,
      L = lens.current!;
    const items = [...Lst.children] as HTMLElement[],
      imgs = [...L.querySelectorAll("img")];
    const N = items.length;
    const show = (i: number) => imgs.forEach((m, j) => m.classList.toggle("on", i >= 0 && j === i % imgs.length));
    const place = (pos: number, blur: number) => {
      const H = items[0].getBoundingClientRect().height || 1;
      Lst.style.transform = `translate3d(0,${(-(pos + 0.5) * H).toFixed(2)}px,0)`;
      Lst.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
      for (let i = Math.max(0, Math.floor(pos) - 4); i <= Math.min(N - 1, Math.ceil(pos) + 4); i++) {
        const d = Math.abs(i - pos);
        items[i].style.opacity = (d < 0.5 ? 1 - d * 0.6 : Math.max(0.16, 0.7 - (d - 0.5) * 0.32)).toFixed(3);
      }
    };
    const say = () => {
      S.classList.add("say");
      L.classList.add("empty");
    };

    S.classList.add("on");
    place(0, 0);
    let raf = 0,
      iv: ReturnType<typeof setInterval> | undefined;
    if (prefersReducedMotion()) {
      place(N - 1, 0);
      say();
    } else {
      const t0 = performance.now() + START_MS;
      let prev = 0,
        cur = -2,
        last = t0;
      const loop = (t: number) => {
        const e = (t - t0) / ROLL_MS;
        if (e >= 0) {
          const p = eio5(Math.min(1, e)),
            pos = p * (N - 1),
            dt = Math.max(0.001, (t - last) / 1000);
          place(pos, Math.min(1.6, (Math.abs(pos - prev) / dt) * 0.045));
          prev = pos;
          const i = Math.round(pos);
          if (i !== cur) {
            cur = i;
            show(i < N - 1 ? i : -1);
          }
          if (e > SAY_AT && !S.classList.contains("say")) say();
          if (e >= 1) {
            place(N - 1, 0);
            return;
          }
        }
        last = t;
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    // the empty monogram looks through the rooms again when hovered
    const again = () => {
      if (isTouch() || !L.classList.contains("empty")) return;
      L.classList.remove("empty");
      let k = 0;
      clearInterval(iv);
      iv = setInterval(() => {
        show(k++);
        if (k > 7) {
          clearInterval(iv);
          L.classList.add("empty");
        }
      }, 95);
    };
    L.addEventListener("pointerenter", again);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(iv);
      L.removeEventListener("pointerenter", again);
    };
  }, []);

  return (
    <section className="nfv cnt cindex" ref={sec} aria-labelledby="nf-h">
      <div className="reel" aria-hidden="true">
        <div className="rlist" ref={list}>
          {names.map((n, i) => (
            <b key={i}>{n}</b>
          ))}
        </div>
      </div>
      <div className="band" aria-hidden="true" />
      <div className="clens ilens" ref={lens} aria-hidden="true">
        {notFound.rooms.map((r) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={r.image} src={r.image} alt="" />
        ))}
      </div>
      <div className="ctext imsg">
        <h1 id="nf-h" aria-label="We looked through every room.">
          <span className="ln" aria-hidden="true">
            <span>We looked through</span>
          </span>
          <span className="ln" aria-hidden="true">
            <span>every room.</span>
          </span>
        </h1>
        <p>This page isn&apos;t in any of them.</p>
        <div className="nlinks">
          {/* a full load on purpose: the home page starts fresh with its loader */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="lk" href="/">
            Back to the home page
          </a>
          <button className="lk" type="button" onClick={() => enquire("General Enquiry")}>
            Start an enquiry
          </button>
        </div>
      </div>
    </section>
  );
}
