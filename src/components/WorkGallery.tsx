"use client";
/**
 * Selected Work: a curved, draggable WebGL gallery.
 *
 * The section is a 420vh track (340vh on phones) with a sticky stage. Scrolling the track moves
 * the row of photographs sideways; dragging adds to it with inertia; clicking a photograph brings it
 * to the centre. Photographs bend away on a curve, sit in a warm grey at the edges and come into full
 * colour near the centre or under the cursor, where a soft ripple follows the pointer.
 * Each photograph wipes in from the top the first time the section is seen.
 *
 * three.js is loaded on demand. Without WebGL the section falls back to a plain grid (.nogl).
 */
import { useEffect, useRef } from "react";
import { work } from "@/content/site";
import { BP, clamp, ease2 } from "@/lib/motion";
import { afterLoad } from "@/lib/img";
import { useUI } from "@/lib/ui";

const VERT = /* glsl */ `
uniform float uCurve, uViewW, uVel; varying vec2 vUv; varying float vX;
void main(){
  vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.); float nx = wp.x / uViewW;
  wp.z -= nx * nx * uCurve;                       // bend away on a curve
  wp.z -= sin(uv.x * 3.14159) * abs(uVel) * 70.;  // bow while moving fast
  wp.y += sin(uv.x * 3.14159) * uVel * -14.;
  vX = nx; gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = /* glsl */ `
uniform sampler2D uTex; uniform float uImgAR, uPlaneAR, uHover, uReveal, uTime; uniform vec2 uMouse;
varying vec2 vUv; varying float vX;
void main(){
  vec2 uv = vUv; if (uv.y > uReveal) discard;                       // wipe-in from the top
  vec2 s = uImgAR > uPlaneAR ? vec2(uPlaneAR / uImgAR, 1.) : vec2(1., uImgAR / uPlaneAR); // object-fit: cover
  float z = .86 + .1 * (1. - uReveal);
  vec2 c = (uv - .5) * s * z + .5; c.x += vX * .07;                  // gentle parallax inside the frame
  float d = distance(vUv, uMouse); vec2 dir = normalize(vUv - uMouse + 1e-4);
  c += dir * sin(d * 26. - uTime * 2.6) * .007 * uHover * smoothstep(.55, 0., d); // ripple under the cursor
  vec3 col = texture2D(uTex, c).rgb;
  float g = dot(col, vec3(.299, .587, .114)); vec3 grey = mix(vec3(g), vec3(.961, .945, .933), .22);
  float k = smoothstep(.06, .34, abs(vX)); k = max(k * (1. - uHover), 0.);
  col = mix(col, grey, k * .92);                                     // warm grey towards the edges
  float edge = smoothstep(0., .012, uReveal - uv.y); col = mix(vec3(.961, .945, .933), col, edge);
  gl_FragColor = vec4(col, 1.);
}`;

export default function WorkGallery() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const catRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const { lenis } = useUI();

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    const hasGL = (() => {
      try {
        const t = document.createElement("canvas");
        return !!(t.getContext("webgl2") || t.getContext("webgl"));
      } catch {
        return false;
      }
    })();
    if (!hasGL) {
      document.documentElement.classList.add("nogl");
      return;
    }

    // three.js and the 12 textures are about 2 MB: fetch them once the section is within two screens,
    // or once the page has loaded and is idle, whichever comes first, so they never compete with the hero
    let started = false;
    const start = () => {
      if (started || disposed) return;
      started = true;
      near.disconnect();
      cancelIdle();
      boot();
    };
    const near = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && start(), {
      rootMargin: "200% 0px",
    });
    near.observe(trackRef.current!);
    const cancelIdle = afterLoad(start);

    const boot = () =>
      import("three").then((THREE) => {
        if (disposed) return;
        const wtrack = trackRef.current!,
          wst = stageRef.current!,
          cv = canvasRef.current!,
          wcat = catRef.current!,
          wbar = barRef.current!;
        const renderer = new THREE.WebGLRenderer({
          canvas: cv,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
        const scene = new THREE.Scene(),
          cam = new THREE.PerspectiveCamera(30, 1, 10, 6000);
        cam.position.z = 1400;
        const geo = new THREE.PlaneGeometry(1, 1, 40, 40),
          loader = new THREE.TextureLoader();
        type U = Record<string, { value: any }>; // eslint-disable-line @typescript-eslint/no-explicit-any
        const meshes = work.map((w, i) => {
          const u: U = {
            uTex: { value: null },
            uImgAR: { value: 1 },
            uPlaneAR: { value: 0.78 },
            uHover: { value: 0 },
            uReveal: { value: 0 },
            uTime: { value: 0 },
            uMouse: { value: new THREE.Vector2(0.5, 0.5) },
            uCurve: { value: 900 },
            uViewW: { value: 1440 },
            uVel: { value: 0 },
          };
          loader.load(w.src, (t) => {
            t.minFilter = THREE.LinearFilter;
            t.generateMipmaps = false;
            u.uTex.value = t;
            u.uImgAR.value = t.image.width / t.image.height;
          });
          const m = new THREE.Mesh(
            geo,
            new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG }),
          );
          m.userData = { i, hover: 0, rev: 0, t0: 0 };
          scene.add(m);
          return m;
        });

        let VW = 1,
          VH = 1,
          cw = 300,
          ch = 380,
          step = 360,
          total = 4320;
        const size = () => {
          VW = wst.clientWidth;
          VH = wst.clientHeight;
          renderer.setSize(VW, VH, false);
          cam.aspect = VW / VH;
          cam.fov = (2 * Math.atan(VH / 2 / cam.position.z) * 180) / Math.PI;
          cam.updateProjectionMatrix();
          ch = Math.min(VH * 0.5, 520);
          cw = ch * 0.78;
          if (VW < BP.mobile) {
            cw = Math.min(VW * 0.64, 300);
            ch = cw / 0.78;
          }
          step = cw * 1.18;
          total = step * work.length;
          meshes.forEach((m) => {
            m.scale.set(cw, ch, 1);
            const u = (m.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms;
            u.uPlaneAR.value = cw / ch;
            u.uViewW.value = VW;
            u.uCurve.value = VW * 0.55;
          });
        };
        size();
        addEventListener("resize", size);

        let off = 0,
          dragWp = 0,
          dragV = 0,
          vel = 0,
          down = false,
          lx = 0,
          moved = 0,
          visible = false,
          revealed = false,
          cur = -1;
        let hovered: InstanceType<typeof THREE.Mesh> | null = null;
        const ray = new THREE.Raycaster(),
          pm = new THREE.Vector2(-9, -9);
        const io = new IntersectionObserver(
          (es) =>
            es.forEach((e) => {
              visible = e.isIntersecting;
              if (visible && !revealed) {
                revealed = true;
                const t0 = performance.now();
                meshes.forEach((m) => (m.userData.t0 = t0));
              }
            }),
          { threshold: 0.01 },
        );
        io.observe(wst);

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
        // a wheel or key scroll takes over from any glide left over after a drag
        const stopGlide = () => (dragV = 0);
        addEventListener("wheel", stopGlide, { passive: true });
        addEventListener("keydown", stopGlide);
        const onLeave = () => pm.set(-9, -9);
        cv.addEventListener("pointerdown", onDown);
        cv.addEventListener("pointermove", onMove);
        cv.addEventListener("pointerup", onUp);
        cv.addEventListener("pointerleave", onLeave);

        const wrap = (v: number) => ((((v + total / 2) % total) + total) % total) - total / 2;
        const clamp1 = (x: number) => Math.max(-1, Math.min(1, x));
        // the caption under the gallery rolls to the category of the photograph in the centre
        let catBusy = false,
          catWant = 0;
        const setCat = (i: number) => {
          if (i === cur) return;
          cur = i;
          catWant = i;
          if (catBusy) return;
          const sp = wcat.firstElementChild as HTMLElement;
          catBusy = true;
          sp.animate(
            [
              { opacity: 1, transform: "none" },
              { opacity: 0, transform: "translateY(-35%)" },
            ],
            { duration: 200, easing: "ease-in", fill: "forwards" },
          ).onfinish = () => {
            sp.textContent = work[catWant].category;
            sp.animate(
              [
                { opacity: 0, transform: "translateY(35%)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 380, easing: "cubic-bezier(.2,.75,.1,1)", fill: "forwards" },
            ).onfinish = () => {
              catBusy = false;
              if (work[catWant].category !== sp.textContent) {
                const w = catWant;
                cur = -1;
                setCat(w);
              }
            };
          };
        };

        let id = 0;
        const frame = (t: number) => {
          id = requestAnimationFrame(frame);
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
          vel += (clamp1((off - prev) / 60) - vel) * 0.12;
          ray.setFromCamera(pm, cam);
          const hit = ray.intersectObjects(meshes)[0];
          hovered = hit ? (hit.object as InstanceType<typeof THREE.Mesh>) : null;
          let best = 1e9,
            bi = 0;
          meshes.forEach((m) => {
            const u = (m.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms,
              i = m.userData.i as number;
            const x = wrap(i * step + off);
            m.position.x = x;
            const n = Math.abs(x) / VW;
            m.position.y = -VH * 0.05;
            const sc = 1 + 0.1 * Math.max(0, 1 - n * 2.6);
            m.scale.set(cw * sc, ch * sc, 1);
            if (Math.abs(x) < best) {
              best = Math.abs(x);
              bi = i;
            }
            const h = m === hovered && !down ? 1 : 0;
            m.userData.hover += (h - m.userData.hover) * 0.08;
            u.uHover.value = m.userData.hover;
            if (hit && m === hovered && hit.uv) u.uMouse.value.copy(hit.uv);
            if (m.userData.t0) {
              const dl = Math.min(n, 1) * 500 + i * 20;
              m.userData.rev = ease2(clamp((t - m.userData.t0 - dl) / 1300));
            }
            u.uReveal.value = m.userData.rev;
            u.uTime.value = t / 1000;
            u.uVel.value = vel;
            m.position.z = 40 * m.userData.hover;
          });
          setCat(bi);
          renderer.render(scene, cam);
        };
        id = requestAnimationFrame(frame);

        cleanup = () => {
          cancelAnimationFrame(id);
          io.disconnect();
          removeEventListener("resize", size);
          removeEventListener("wheel", stopGlide);
          removeEventListener("keydown", stopGlide);
          cv.removeEventListener("pointerdown", onDown);
          cv.removeEventListener("pointermove", onMove);
          cv.removeEventListener("pointerup", onUp);
          cv.removeEventListener("pointerleave", onLeave);
          meshes.forEach((m) => {
            (m.material as InstanceType<typeof THREE.ShaderMaterial>).dispose();
          });
          geo.dispose();
          renderer.dispose();
        };
      });
    return () => {
      disposed = true;
      near.disconnect();
      cancelIdle();
      cleanup();
    };
  }, [lenis]);

  return (
    <section className="work" id="work" aria-label="Selected Work">
      <div className="wtrack" ref={trackRef}>
        <div className="wstage" ref={stageRef}>
          <div className="whead">
            <h2 className="ttl">Selected Work</h2>
          </div>
          <canvas ref={canvasRef} aria-label="Gallery of selected interiors. Scroll or drag to move through it." />
          <div className="wfoot">
            <span />
            <span className="wcat" ref={catRef} aria-live="polite">
              <span>{work[0].category}</span>
            </span>
            <span className="tag whint">Scroll or drag</span>
          </div>
          <div className="wbar">
            <i ref={barRef} />
          </div>
        </div>
      </div>
      <div className="gridfb">
        {work.map((w) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={w.src} src={w.src} alt={`${w.category} interior`} loading="lazy" />
        ))}
      </div>
    </section>
  );
}
