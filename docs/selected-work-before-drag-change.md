# Selected Work gallery: how it worked before the drag change (25 Dec 2026)

This note keeps the old Selected Work behaviour, so it can be put back exactly if the client asks.
The project is not under git, so this note is the only record of the old code.

Files involved: `src/components/WorkGallery.tsx`, `src/styles/responsive.css`, `src/styles/work.css`.

## What it did before

**Desktop and phones worked the same way:**

- The section was a tall track with a sticky stage: **420vh on desktop, 340vh on phones**.
- Scrolling the page through the track moved the row of photographs sideways and filled the progress bar.
- Dragging did *the same thing as scrolling*: it scrolled the page inside the track (through Lenis).
  So a drag also moved the progress bar, and the row **stopped at the first and last photograph** (no endless loop).
- Dragging only worked while the gallery was pinned, so a drag never jumped the page into the section.
- Clicking a photograph scrolled the page (smoothly, 1.1s) to where that photograph sat in the centre.
- On phones the progress bar was shown and the caption (Bedroom, Kid's room…) sat 4.5vh above the bottom of the screen.

## What it does now (for comparison)

- **Desktop:** scrolling (420vh track) moves the row and fills the bar. Dragging moves the row on its own, loops
  endlessly, and never touches the bar or the page. Clicking centres a photograph by the shortest way round, with no page scroll.
- **Phones:** the track is one screen tall, so scrolling passes the gallery by. Only a drag moves the row: first to
  last photograph, no loop, settling on the nearest one. The progress bar is hidden and the caption sits just under the centred photograph.

## How to revert

### 1. `src/components/WorkGallery.tsx`

**Header comment.** Put back:

```ts
 * The section is a 420vh track (340vh on phones) with a sticky stage. Scrolling the track moves
 * the row of photographs sideways; dragging adds to it with inertia; clicking a photograph brings it
 * to the centre.
```

**Imports and hook.** Put back the `useUI` import and the `lenis` hook, and the effect's dependency on it:

```ts
import { afterLoad } from "@/lib/img";
import { useUI } from "@/lib/ui";
// ...
  const barRef = useRef<HTMLElement>(null);
  const { lenis } = useUI();
// ... and at the end of the effect:
  }, [lenis]);
```

**State.** In the `let off = 0, ...` block, `dragOff = 0` was `dragWp = 0`.

**Pointer handling.** Replace everything from the comment `// Two ways to move the row, kept apart:`
down to just before `const stopGlide = ...` with:

```ts
        // Dragging drives the same thing scrolling does: the page's position inside the 420vh track.
        // So the progress bar follows, and the row stops at the first and last photograph.
        // wp is 0..1 through the track; one unit of wp moves the row by (n - 1) steps.
        const trackRange = () => wtrack.offsetHeight - innerHeight;
        const trackWp = () => -wtrack.getBoundingClientRect().top / trackRange();
        const pinned = () => {
          const p = trackWp();
          return p >= -0.001 && p <= 1.001;
        };
        const scrollToWp = (wp: number, smooth = false) => {
          const y = scrollY + wtrack.getBoundingClientRect().top + clamp(wp) * trackRange();
          const l = lenis.current;
          if (l) l.scrollTo(y, smooth ? { duration: 1.1 } : { immediate: true });
          else scrollTo({ top: y, behavior: smooth ? "smooth" : "instant" });
        };
        // drag pixels → wp (the 1.3 keeps the old drag feel: the row moves a little faster than the cursor)
        const pxToWp = (dx: number) => (dx * 1.3) / ((work.length - 1) * step);

        const onDown = (e: PointerEvent) => {
          down = true;
          lx = e.clientX;
          moved = 0;
          dragV = 0;
          dragWp = clamp(trackWp());
          cv.classList.add("grab");
          cv.setPointerCapture(e.pointerId);
        };
        const onMove = (e: PointerEvent) => {
          const r = cv.getBoundingClientRect();
          pm.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
          if (down) {
            const dx = e.clientX - lx;
            lx = e.clientX;
            moved += Math.abs(dx);
            dragV = dx;
            // only while the gallery is pinned, so a drag never jumps the page into the section
            if (pinned()) {
              dragWp = clamp(dragWp - pxToWp(dx));
              scrollToWp(dragWp);
            }
          }
        };
        const onUp = () => {
          down = false;
          cv.classList.remove("grab");
          // click → bring that photograph to the centre (as far as the ends allow)
          if (moved < 6 && hovered && pinned()) {
            dragV = 0;
            // photograph i sits in the centre at wp = i / (n - 1)
            scrollToWp((hovered.userData.i as number) / (work.length - 1), true);
          }
        };
```

(That replacement also drops the newer `onDown` lines that set `pm` from the touch point, and `onCancel`.)

**Listeners.** Remove the `pointercancel` listener (`onCancel`) and the `mobileMQ` "change" listener, plus their
removal lines in `cleanup`.

**wrap / trackWp / scrollOff.** Replace the `function wrap(...)`, `trackWp` and `function scrollOff()` block with the one-liner:

```ts
        const wrap = (v: number) => ((((v + total / 2) % total) + total) % total) - total / 2;
```

**Frame loop.** Replace everything from `if (!visible) return;` down to `off += (tgt - off) * 0.085;`, and the
two bar lines after it, with:

```ts
          if (!visible) return;
          const max = wtrack.offsetHeight - innerHeight,
            wp = clamp(-wtrack.getBoundingClientRect().top / max);
          wbar.style.transform = `scaleX(${wp})`;
          // after a drag, the row glides on and slows down; it stops dead at either end
          if (!down && Math.abs(dragV) > 0.3 && pinned()) {
            dragWp = clamp(dragWp - pxToWp(dragV));
            scrollToWp(dragWp);
            dragV = dragWp <= 0 || dragWp >= 1 ? 0 : dragV * 0.92;
          }
          const tgt = -wp * (work.length - 1) * step,
            prev = off;
          off += (tgt - off) * 0.085;
```

**Positions.** Change `const x = mob ? i * step + off : wrap(i * step + off);` back to `const x = wrap(i * step + off);`.

### 2. `src/styles/responsive.css` (inside `@media (max-width: 767px)`)

- `.wtrack` was `height: 340vh;`. It is now `100vh` / `100svh`.
- Remove the phone-only rules added for the gallery: `.wbar { display: none; }` and the `.wfoot` `top` / `bottom`
  override that pulls the caption up under the photograph. The caption then goes back to `bottom: 4.5vh` from `work.css`.

### 3. `src/styles/work.css`

No changes were made here.

## Later change (29 Dec 2026): no pinned scroll on desktop

The "now" section above is out of date for desktop. The section no longer sticks: `.wstage` is only as tall as its
content, scrolling passes it by, only a drag moves the row (endless loop), and the progress bar is gone.
Just before this, desktop used: `.wtrack { height: 680vh }`, a sticky 100vh `.wstage`, a `.wbar` progress bar, and
`scrollOff() = -trackWp() * span()` added to `dragOff`, with
`trackWp() = clamp(-wtrack.getBoundingClientRect().top / (wtrack.offsetHeight - innerHeight))`.
`.svc` top padding was 22vh (now 10vh).
