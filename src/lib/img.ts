/**
 * Responsive image helpers. `scripts/generate-responsive-images.mjs` writes smaller copies of each
 * photograph to /images/sized/… and lists them in content/image-sizes.json; `img()` turns that into
 * srcset + sizes so the browser picks the smallest copy that is still sharp at the size drawn.
 *
 * `sizes` must describe how wide the image is drawn (including any CSS scale), erring large:
 * too large only costs bytes, too small would soften the picture.
 */
import manifest from "@/content/image-sizes.json";

type Entry = [width: number, height: number, copies: number[]];
const sized = manifest as unknown as Record<string, Entry>;

export function srcSet(src: string): string | undefined {
  const e = sized[src];
  if (!e || e[2].length === 0) return undefined;
  const [w, , copies] = e;
  const base = src.replace(/^\/images\//, "/images/sized/").replace(/\.webp$/, "");
  return [...copies.map((c) => `${base}-${c}.webp ${c}w`), `${src} ${w}w`].join(", ");
}

/** Width ÷ height of a listed image (1 if unknown). */
export const aspect = (src: string) => {
  const e = sized[src];
  return e ? e[0] / e[1] : 1;
};

/**
 * How many times wider than its frame an image is drawn under object-fit: cover
 * (a landscape photo in a portrait frame overflows sideways). `frameAR` is the frame's width ÷ height.
 */
export const coverScale = (src: string, frameAR: number) => Math.max(1, aspect(src) / frameAR);

/** Props for an <img>: sizes and srcSet come before src so the browser never fetches src first. */
export function img(src: string, sizes: string) {
  const set = srcSet(src);
  return set ? { sizes, srcSet: set, src } : { src };
}

/**
 * Runs `cb` once the page has finished loading and the main thread is idle, so non-urgent
 * downloads don't compete with the first screen. Returns a cancel function.
 */
export function afterLoad(cb: () => void): () => void {
  let idle = 0,
    cancelled = false;
  const go = () => {
    if (cancelled) return;
    const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    idle = ric(() => !cancelled && cb(), { timeout: 2500 } as IdleRequestOptions);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", go);
    if (idle) (window.cancelIdleCallback ?? window.clearTimeout)(idle);
  };
}
