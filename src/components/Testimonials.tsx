"use client";
/**
 * Testimonials: a photograph or film inside the monogram, the words beside it (stacked on tablet/phone).
 * Auto-advances while in view (7s, films 9s) with a progress line; pauses while a drawer or the film is open.
 * Words of the quote rise in one after another. A film opens out of the mark into a full-screen player,
 * the same way the loader opens the site.
 */
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { testimonials as Q } from "@/content/site";
import { useUI } from "@/lib/ui";
import { MARK_ANCHOR, MARK_AR, ease2 } from "@/lib/motion";
import { img } from "@/lib/img";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Testimonials() {
  const { drawer, lenis } = useUI();
  const [qi, setQi] = useState(0);
  const [shown, setShown] = useState(0); // the quote currently displayed (lags qi during the fade)
  const [quoteIn, setQuoteIn] = useState(false);
  const [whoOut, setWhoOut] = useState(false);
  const [film, setFilm] = useState(false);
  const section = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const cur = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLElement>(null);
  const lb = useRef<HTMLDivElement>(null);
  const lbv = useRef<HTMLVideoElement>(null);
  const state = useRef({ qt: 0, visible: false, paused: false, first: true });
  state.current.paused = drawer !== null || film;
  const qiRef = useRef(qi);
  qiRef.current = qi;

  // the films (and their posters) load only once the section is within a screen of the viewport
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => setNear(e.isIntersecting)), {
      rootMargin: "100% 0px",
    });
    io.observe(section.current!);
    return () => io.disconnect();
  }, []);

  // the current testimonial's film plays while the section is near; the rest stay paused
  useEffect(() => {
    const vids = [...media.current!.querySelectorAll("video")];
    vids.forEach((v) =>
      near && v.dataset.i === String(qi) ? ((v.preload = "auto"), v.play().catch(() => {})) : v.pause(),
    );
  }, [qi, near]);

  // change of testimonial: media cross-fades, counter rolls, quote fades out and words rise back in
  useEffect(() => {
    state.current.qt = 0;
    const nt = pad(qi + 1),
      el = cur.current!;
    if (state.current.first) {
      state.current.first = false;
      el.textContent = nt;
      setQuoteIn(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setQuoteIn(true)));
      return;
    }
    el.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], {
      duration: 280,
      easing: "ease-in",
    }).onfinish = () => {
      el.textContent = nt;
      el.animate([{ transform: "translateY(100%)" }, { transform: "none" }], {
        duration: 420,
        easing: "cubic-bezier(.2,.75,.1,1)",
      });
    };
    setQuoteIn(false);
    setWhoOut(true);
    const t = setTimeout(() => {
      setShown(qi);
      setWhoOut(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setQuoteIn(true)));
    }, 450);
    return () => clearTimeout(t);
  }, [qi]);

  // auto-advance while visible
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => (state.current.visible = e.isIntersecting)));
    io.observe(section.current!);
    let last = performance.now(),
      id = 0;
    const loop = (t: number) => {
      const dt = t - last;
      last = t;
      const s = state.current,
        dur = Q[qiRef.current].film ? 9000 : 7000;
      if (s.visible && !s.paused) {
        s.qt += dt;
        if (s.qt > dur) setQi((i) => (i + 1) % Q.length);
      }
      line.current!.style.transform = `scaleX(${Math.min(1, s.qt / dur)})`;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
    };
  }, []);

  const openFilm = useCallback(() => {
    const q = Q[qiRef.current];
    if (!q.film) return;
    const L = lb.current!,
      V = lbv.current!,
      r = media.current!.getBoundingClientRect();
    V.src = q.film;
    V.currentTime = 0;
    V.play().catch(() => {});
    setFilm(true);
    lenis.current?.stop();
    const w0 = r.width,
      P = [r.left + MARK_ANCHOR[0] * w0, r.top + (MARK_ANCHOR[1] * w0) / MARK_AR],
      to = Math.max(innerWidth, innerHeight) * 9;
    let st: number | null = null;
    L.classList.remove("full");
    const grow = (t: number) => {
      if (st === null) st = t;
      const p = Math.min(1, (t - st) / 1500),
        w = w0 * Math.pow(to / w0, ease2(p)),
        h = w / MARK_AR;
      L.style.setProperty("-webkit-mask-size", `${w}px ${h}px`);
      L.style.maskSize = `${w}px ${h}px`;
      const pos = `${P[0] - MARK_ANCHOR[0] * w}px ${P[1] - MARK_ANCHOR[1] * h}px`;
      L.style.setProperty("-webkit-mask-position", pos);
      L.style.maskPosition = pos;
      if (p < 1) requestAnimationFrame(grow);
      else L.classList.add("full");
    };
    requestAnimationFrame(grow);
  }, [lenis]);
  const closeFilm = useCallback(() => {
    lbv.current!.pause();
    setFilm(false);
    lb.current!.classList.remove("full");
    if (!document.body.classList.contains("drawn")) lenis.current?.start();
  }, [lenis]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && film) closeFilm();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [film, closeFilm]);

  const q = Q[shown],
    isFilm = !!Q[qi].film;
  return (
    <>
      <section className="voices" id="voices" aria-label="Testimonials" ref={section}>
        <div className="vstage">
          <div
            className={`vwrap${isFilm ? " film" : ""}`}
            onClick={openFilm}
            role={isFilm ? "button" : undefined}
            aria-label={isFilm ? `Play ${Q[qi].name}'s film` : undefined}
            tabIndex={isFilm ? 0 : undefined}
            onKeyDown={(e) => {
              if (isFilm && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                openFilm();
              }
            }}
          >
            <div className="vmedia" ref={media}>
              {Q.map((t, i) =>
                t.film ? (
                  <video
                    key={t.name}
                    data-i={i}
                    className={`vm${i === qi ? " on" : ""}`}
                    src={t.film}
                    poster={near ? t.image : undefined}
                    muted
                    loop
                    playsInline
                    preload="none"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={t.name}
                    className={`vm${i === qi ? " on" : ""}`}
                    {...img(t.image, "(max-width: 600px) 100vw, 560px")}
                    alt=""
                    loading="lazy"
                  />
                ),
              )}
            </div>
            <span className="play" aria-hidden="true">
              Play
            </span>
          </div>
          <div className="vq">
            <blockquote className={quoteIn ? "in" : undefined}>
              {q.quote.split(" ").map((w, j) => (
                <Fragment key={`${shown}-${j}`}>
                  <span style={{ transitionDelay: `${j * 30}ms` }}>{w}</span>{" "}
                </Fragment>
              ))}
            </blockquote>
            <div className={`who${whoOut ? " out" : ""}`}>
              <b>{q.name}</b>
              <span className="tag">{q.role}</span>
            </div>
            <div className="vnav">
              <span className="vcount" aria-live="polite">
                <span className="cur">
                  <span ref={cur}>01</span>
                </span>
                <small>/ {pad(Q.length)}</small>
              </span>
              <span className="vline">
                <i ref={line} />
              </span>
              <button
                className="varr pv"
                type="button"
                aria-label="Previous testimonial"
                onClick={() => setQi((i) => (i - 1 + Q.length) % Q.length)}
              >
                <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor">
                  <path d="M14 5H1M5 1L1 5l4 4" />
                </svg>
              </button>
              <button
                className="varr nx"
                type="button"
                aria-label="Next testimonial"
                onClick={() => setQi((i) => (i + 1) % Q.length)}
              >
                <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor">
                  <path d="M0 5h13M9 1l4 4-4 4" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className={`lightbox${film ? " on" : ""}`} ref={lb} aria-hidden={!film}>
        <button className="x lk" type="button" style={{ color: "#F5F1EE" }} onClick={closeFilm}>
          Close
        </button>
        <video ref={lbv} playsInline controls />
      </div>
    </>
  );
}
