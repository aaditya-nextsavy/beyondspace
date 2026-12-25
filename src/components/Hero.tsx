"use client";
/**
 * Loader + front page.
 *
 * Loader: a counter runs 000→100 while rooms flick inside the monogram (a CSS mask),
 * then the mask grows past the screen and the page opens (body.open).
 *
 * Scroll story (the .track is 430vh tall, the .stage is sticky):
 *   prog 0 → .30  the room closes into a framed window              (stage a)
 *   prog .04→ .36 "Beyond Spaces" comes together in the centre       (stage b)
 *   prog .46→ .72 the words move apart, the About line fades in      (stage c)
 *   prog .58→ .82 the About line lights word by word                 (stage d)
 * Landscape: the words part left/right. Portrait (phones, upright tablets): top/bottom.
 * The pointer drifts the photo a few pixels and clears the ivory wash around itself;
 * on touch screens the clear patch drifts on its own.
 */
import { Fragment, useEffect, useRef } from "react";
import { hero } from "@/content/site";
import { useUI } from "@/lib/ui";
import { img } from "@/lib/img";
import {
  BP,
  MARK_ANCHOR,
  MARK_AR,
  clamp,
  ease,
  ease2,
  heroMotion,
  isPortrait,
  isTouch,
  mix,
  prefersReducedMotion,
} from "@/lib/motion";

const WORD_1 = "Beyond";
const WORD_2 = "Spaces";
const LOADER_MS = 2600;

/**
 * The loader plays once per browser session. A session cookie (no expiry) is shared by every
 * tab and cleared when the browser closes; sessionStorage would not cover new tabs.
 * The head script in app/layout.tsx reads the same cookie to hide the loader before first paint.
 */
const INTRO_COOKIE = "bs_intro"; // keep in step with the head script in app/layout.tsx
const introSeen = () => document.cookie.split("; ").includes(`${INTRO_COOKIE}=1`);
const markIntroSeen = () => {
  document.cookie = `${INTRO_COOKIE}=1; path=/; SameSite=Lax`;
};
const OPEN_MS = 1700;

export default function Hero() {
  const { openDrawer, setOpened } = useUI();
  const track = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const w1 = useRef<HTMLSpanElement>(null);
  const w2 = useRef<HTMLSpanElement>(null);
  const about = useRef<HTMLDivElement>(null);
  const aboutP = useRef<HTMLParagraphElement>(null);
  const count = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = prefersReducedMotion();
    // no loader for reduced motion, for arriving from another page with a section in the address,
    // or once it has played this browser session (refreshes, new and duplicated tabs all skip it)
    const skip = reduce || location.hash.length > 1 || introSeen();
    if (!skip) markIntroSeen();
    const touch = isTouch();
    const L = lens.current!,
      PH = photo.current!,
      V = veil.current!,
      W1 = w1.current!,
      W2 = w2.current!;
    const A = about.current!,
      TR = track.current!,
      C = count.current!;
    const fls = [...L.querySelectorAll<HTMLImageElement>(".fl")];
    const L1 = [...W1.children] as HTMLElement[],
      L2 = [...W2.children] as HTMLElement[];
    const AW = [...aboutP.current!.querySelectorAll("span")];
    const rafs = new Set<number>();
    const raf = (f: FrameRequestCallback) => {
      const id = requestAnimationFrame((t) => {
        rafs.delete(id);
        f(t);
      });
      rafs.add(id);
    };
    const timers: ReturnType<typeof setTimeout>[] = [];

    let opened = skip,
      introT = 0;
    let vr = 0,
      vin = false;
    let mx = 0.5,
      my = 0.5,
      sx = 0.5,
      sy = 0.5,
      gx = 0.5,
      gy = 0.5;
    let prog = 0,
      kb = 1.12;
    type Box = { x: number; y: number; w: number; h: number };
    let nat: Box[] | null = null;
    const measure = () => {
      nat = [W1, W2].map((w) => ({ x: w.offsetLeft, y: w.offsetTop, w: w.offsetWidth, h: w.offsetHeight }));
    };

    const onMove = (e: PointerEvent) => {
      vin = true;
      mx = e.clientX / innerWidth;
      my = e.clientY / innerHeight;
    };
    const onLeave = () => {
      vin = false;
    };
    addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    addEventListener("resize", measure);
    document.fonts.ready.then(measure);

    // ---- loader
    let LW = 150,
      LP: [number, number] | null = null;
    const placeLens = () => {
      const w = LW,
        h = w / MARK_AR;
      if (!LP)
        LP = [
          innerWidth / 2 - 75 + MARK_ANCHOR[0] * 150,
          innerHeight / 2 - 75 / MARK_AR + (MARK_ANCHOR[1] * 150) / MARK_AR,
        ];
      L.style.setProperty("-webkit-mask-size", `${w}px ${h}px`);
      L.style.maskSize = `${w}px ${h}px`;
      const pos = `${LP[0] - MARK_ANCHOR[0] * w}px ${LP[1] - MARK_ANCHOR[1] * h}px`;
      L.style.setProperty("-webkit-mask-position", pos);
      L.style.maskPosition = pos;
    };
    const openUp = () => {
      L.classList.add("unmasked");
      document.body.classList.add("open");
      opened = true;
      introT = performance.now();
      setOpened(true);
    };
    const onResizeLoader = () => {
      if (!opened) {
        LP = null;
        placeLens();
      }
    };
    // a refresh further down the page (see the head script in app/layout.tsx): go back to where the
    // visitor was before anything shows. Runs before Lenis starts (UIProvider's effect runs after this one).
    const root = document.documentElement;
    const restoring = root.classList.contains("restoring");
    if (restoring) scrollTo(0, Number(root.dataset.y) || 0);

    if (skip) {
      PH.classList.add("on");
      openUp();
    } else {
      placeLens();
      addEventListener("resize", onResizeLoader);
      let t0: number | null = null;
      const intro = (t: number) => {
        if (t0 === null) t0 = t;
        const p = Math.min(1, (t - t0) / LOADER_MS);
        C.textContent = String(Math.round(p * 100)).padStart(3, "0");
        const i = Math.min(fls.length, Math.floor(p * (fls.length + 1)));
        fls.forEach((m, j) => m.classList.toggle("on", j === i));
        PH.classList.toggle("on", i === fls.length);
        if (p < 1) return raf(intro);
        timers.push(
          setTimeout(() => {
            fls.forEach((m) => m.classList.remove("on"));
            PH.classList.add("on");
            const from = 150,
              to = Math.max(innerWidth, innerHeight) * 9;
            let s: number | null = null;
            const grow = (t: number) => {
              if (s === null) s = t;
              const q = Math.min(1, (t - s) / OPEN_MS);
              LW = from * Math.pow(to / from, ease2(q));
              placeLens();
              if (q < 1) raf(grow);
              else openUp();
            };
            raf(grow);
          }, 300),
        );
      };
      raf(intro);
    }

    // ---- scroll story
    let first = true;
    const loop = (t: number) => {
      if (!nat) measure();
      const [n1, n2] = nat!;
      const intro = opened ? (reduce ? 1 : clamp((t - introT) / 1600)) : 0;
      const max = TR.offsetHeight - innerHeight,
        raw = clamp(-TR.getBoundingClientRect().top / max);
      // the first frame starts where the page already is, so nothing (the menu above all)
      // sweeps into place after a refresh part-way down
      prog = first || reduce ? raw : prog + (raw - prog) * 0.09;
      if (first && restoring) {
        // everything is placed: show the page (after one more frame, so the menu has drawn too)
        raf(() => raf(() => root.classList.remove("restoring")));
      }
      first = false;
      const a = ease2(clamp(prog / 0.3)),
        b = ease2(clamp((prog - 0.04) / 0.32)),
        c = ease2(clamp((prog - 0.46) / 0.26)),
        d = clamp((prog - 0.58) / 0.24);
      heroMotion.prog = prog;
      heroMotion.a = a;

      // letters rise in once the page opens
      L1.forEach((ch, i) => {
        const v = ease(clamp(intro * 1.35 - i * 0.06));
        ch.style.transform = `translate3d(0,${(1 - v) * 150}%,0)`;
      });
      L2.forEach((ch, i) => {
        const v = ease(clamp(intro * 1.35 - 0.12 - i * 0.06));
        ch.style.transform = `translate3d(0,${(1 - v) * 150}%,0)`;
      });

      const portrait = isPortrait();
      if (opened) {
        const fx = portrait ? (innerWidth < BP.mobile ? 8 : 13) : 30,
          fy = portrait ? 13 : 14;
        const ix = fx * a,
          iy = mix(fy * a, 50, c);
        L.style.clipPath = `inset(${iy}vh ${ix}vw ${iy}vh ${ix}vw)`;
      }

      // target 1: together in the centre; target 2: apart (left/right or top/bottom)
      const gap = n1.h * 0.18,
        k1 = Math.min(0.62, (innerWidth * 0.62) / (n1.w + n2.w + gap));
      const tw = k1 * (n1.w + n2.w + gap),
        x0 = (innerWidth - tw) / 2,
        y1 = innerHeight / 2 - (k1 * n1.h) / 2;
      const T1 = [
        { x: x0, y: y1 },
        { x: x0 + k1 * (n1.w + gap), y: y1 },
      ];
      let k2: number, T2: { x: number; y: number }[];
      if (!portrait) {
        k2 = Math.min(k1, (innerWidth * 0.25) / Math.max(n1.w, n2.w));
        const ac = innerHeight * 0.5;
        T2 = [
          { x: innerWidth * 0.02, y: ac - (k2 * n1.h) / 2 },
          { x: innerWidth * 0.98 - k2 * n2.w, y: ac - (k2 * n1.h) / 2 },
        ];
      } else {
        k2 = Math.min(k1, (innerWidth * (innerWidth < BP.mobile ? 0.44 : 0.36)) / Math.max(n1.w, n2.w));
        T2 = [
          { x: innerWidth * 0.04, y: Math.max(innerHeight * 0.12, 72) },
          { x: innerWidth * 0.96 - k2 * n2.w, y: innerHeight * 0.9 - k2 * n1.h },
        ];
      }
      (
        [
          [W1, n1, 0],
          [W2, n2, 1],
        ] as const
      ).forEach(([el, n, j]) => {
        const k = mix(mix(1, k1, b), k2, c),
          x = mix(mix(n.x, T1[j].x, b), T2[j].x, c),
          y = mix(mix(n.y, T1[j].y, b), T2[j].y, c);
        el.style.transform = `translate3d(${x - n.x}px,${y - n.y}px,0) scale(${k})`;
        el.style.translate = `${(sx - 0.5) * 4 * (1 - b)}px ${(sy - 0.5) * 2.5 * (1 - b)}px`;
      });

      A.style.opacity = String(c);
      A.classList.toggle("live", c > 0.6);
      A.classList.toggle("done", d > 0.9);
      const lit = Math.round(d * AW.length);
      AW.forEach((s, i) => s.classList.toggle("lit", i < lit));

      sx += (mx - sx) * 0.045;
      sy += (my - sy) * 0.045;
      let rx = mx,
        ry = my;
      if (touch) {
        const tt = t / 1000;
        rx = 0.5 + 0.24 * Math.sin(tt * 0.29);
        ry = 0.5 + 0.17 * Math.sin(tt * 0.21 + 1.3);
        vin = true;
      }
      gx += (rx - gx) * 0.08;
      gy += (ry - gy) * 0.08;
      kb += (1.06 - ease(intro) * 0.04 - kb) * 0.04;
      if (raw < 1) {
        PH.style.transform = `translate3d(${-(sx - 0.5) * 9}px,${-(sy - 0.5) * 6}px,0) scale(${kb + prog * 0.05})`;
        // the cursor clears the wash and shows the room in its true colour
        vr += ((vin && opened ? Math.min(innerWidth, innerHeight) * 0.62 : 0) - vr) * 0.06;
        const r = L.getBoundingClientRect();
        V.style.setProperty("--x", `${gx * innerWidth - r.left}px`);
        V.style.setProperty("--y", `${gy * innerHeight - r.top}px`);
        V.style.setProperty("--r", `${vr.toFixed(1)}px`);
      }
      raf(loop);
    };
    raf(loop);

    return () => {
      rafs.forEach(cancelAnimationFrame);
      timers.forEach(clearTimeout);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", measure);
      removeEventListener("resize", onResizeLoader);
    };
  }, [setOpened]);

  return (
    <>
      <div className="mark" aria-hidden="true">
        Beyond Spaces
      </div>
      <div className="count" ref={count} aria-hidden="true">
        000
      </div>
      <div className="track" id="top" ref={track}>
        <section className="stage" aria-label="Beyond Spaces">
          <div className="lens" ref={lens}>
            {hero.loaderImages.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} className="fl" src={src} alt="" />
            ))}
            {/* drawn at 106% and scaled up to ~1.1 while it moves; sizes covers the cover-crop and the scale */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={photo}
              className="photo"
              {...img(hero.image, "max(117vw, 208vh)")}
              alt={hero.alt}
              fetchPriority="high"
            />
            <div className="veil" ref={veil} />
          </div>
          <h1 className="name" aria-label="Beyond Spaces">
            <span className="word w1" ref={w1}>
              {[...WORD_1].map((c, i) => (
                <i key={i} aria-hidden="true">
                  {c}
                </i>
              ))}
            </span>
            <span className="word w2" ref={w2}>
              {[...WORD_2].map((c, i) => (
                <i key={i} aria-hidden="true">
                  {c}
                </i>
              ))}
            </span>
          </h1>
          <div className="about" id="studio" ref={about}>
            <p ref={aboutP}>
              {hero.about.split(" ").map((w, i) => (
                <Fragment key={i}>
                  <span>{w}</span>{" "}
                </Fragment>
              ))}
            </p>
            <button className="lk" type="button" onClick={() => openDrawer("story")}>
              Read the story
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
