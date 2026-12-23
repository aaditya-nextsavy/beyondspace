/** Easing and maths shared by every animated component. */
export const ease = (x: number) => 1 - Math.pow(1 - x, 3); // easeOutCubic
export const ease2 = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // easeInOutCubic
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** CSS uses the same numbers (styles/responsive.css). */
export const BP = { mobile: 768, tablet: 1200, desktop: 1680 } as const;

export const isTouch = () => typeof window !== "undefined" && matchMedia("(hover: none)").matches;
export const prefersReducedMotion = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Phones, and tablets held upright: the hero name opens top/bottom instead of left/right. */
export const isPortrait = () => innerWidth < BP.mobile || innerWidth / innerHeight < 0.85;

/** The monogram's aspect ratio and the point the loader and film lightbox grow from (fractions of the mark). */
export const MARK_AR = 1736 / 1472;
export const MARK_ANCHOR: [number, number] = [0.2, 0.76];

/**
 * Hero → nav link. The hero writes its smoothed scroll progress here every frame;
 * the nav reads it to ride down from the middle of the screen and dock at the top.
 */
export const heroMotion = { prog: 0, a: 0 };
