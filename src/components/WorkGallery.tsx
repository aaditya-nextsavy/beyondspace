"use client";
/**
 * Selected Work: a curved, draggable WebGL gallery.
 *
 * The section is only as tall as its content and scrolls by like any other. Only a drag moves the row, with
 * inertia. Desktop and tablets: it loops round endlessly. Phones: it runs from the first photograph to the
 * last and settles on one.
 * Clicking or tapping a photograph brings it to the centre. Photographs bend away on a curve, sit in a warm grey at the edges and come into full
 * colour near the centre or under the cursor, where a soft ripple follows the pointer.
 * Each photograph wipes in from the top the first time the section is seen. Until its file has loaded
 * it shows as a cream gradient with a slow sheen, then the photograph fades in over it.
 *
 * three.js is loaded on demand. Without WebGL the section falls back to a plain grid (.nogl).
 */
import { useEffect, useRef } from "react";
import { work } from "@/content/site";
import { BP, clamp, ease2 } from "@/lib/motion";
import { afterLoad } from "@/lib/img";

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
uniform sampler2D uTex; uniform float uImgAR, uPlaneAR, uHover, uReveal, uTime, uCardGrey, uLoaded; uniform vec2 uMouse;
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
  float k = smoothstep(.06, .34, abs(vX));
  if (uCardGrey >= 0.) k = uCardGrey;                               // phones: the whole card at once
  k = max(k * (1. - uHover), 0.);                                    // full colour under the cursor
  col = mix(col, grey, k * .92);                                     // warm grey towards the edges
  if (uLoaded < 1.) {                                                // skeleton until the photograph loads
    vec3 cream = mix(vec3(.851, .808, .757), vec3(.925, .898, .863), clamp(uv.y * .75 + uv.x * .25, 0., 1.));
    float p = fract(uTime * .45) * 2.2 - .6;                         // the sheen crosses the card on a slant
    float sheen = 1. - smoothstep(0., .42, abs(uv.x + (uv.y - .5) * .35 - p));
    cream = mix(cream, vec3(.973, .957, .937), sheen * .7);
    col = mix(cream, col, uLoaded);
  }
  float edge = smoothstep(0., .012, uReveal - uv.y); col = mix(vec3(.961, .945, .933), col, edge);
  gl_FragColor = vec4(col, 1.);
}`;

export default function WorkGallery() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headRef = useRef<HTMLDivElement>(null);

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

    // three.js and the 23 textures are about 4 MB: fetch them once the section is within two screens,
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
    near.observe(stageRef.current!);
    const cancelIdle = afterLoad(start);

    const boot = () =>
      import("three").then((THREE) => {
        if (disposed) return;
        const wst = stageRef.current!,
          cv = canvasRef.current!,
          head = headRef.current!;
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
        const meshes = work.map((src, i) => {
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
            uCardGrey: { value: -1 },
            uLoaded: { value: 0 },
          };
          loader.load(src, (t) => {
            t.minFilter = THREE.LinearFilter;
            t.generateMipmaps = false;
            u.uTex.value = t;
            u.uImgAR.value = t.image.width / t.image.height;
          });
          const m = new THREE.Mesh(
            geo,
            new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG }),
          );
          m.userData = { i, hover: 0, rev: 0, t0: 0, tLoad: 0 };
          scene.add(m);
          return m;
        });

        // desktop and tablets: space above and below the centre photograph, matching .wstage in work.css
        const HEAD_GAP = 40,
          FOOT = 88;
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
          // what the stage (work.css) leaves under the title; the centre photograph is enlarged 1.1 times
          ch = Math.max(120, (VH - head.offsetTop - head.offsetHeight - HEAD_GAP - FOOT) / 1.1);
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
          dragOff = 0, // px the row has been dragged
          dragV = 0,
          vel = 0,
          down = false,
          lx = 0,
          moved = 0,
          visible = false,
          revealed = false;
        let hovered: InstanceType<typeof THREE.Mesh> | null = null;
        const ray = new THREE.Raycaster(),
          pm = new THREE.Vector2(-9, -9);
        const io = new IntersectionObserver(
          (es) =>
            es.forEach((e) => {
              visible = e.isIntersecting;
              // wait until the photographs, not just the space above the title, are coming into view
              if (e.intersectionRatio >= 0.2 && !revealed) {
                revealed = true;
              }
            }),
          { threshold: [0.01, 0.2] },
        );
        io.observe(wst);

        // Only a drag moves the row; scrolling just passes the section by.
        //  desktop and tablets: loops round endlessly.
        //  phones: from the first photograph to the last (no loop).
        const mobileMQ = matchMedia(`(max-width: ${BP.mobile - 1}px)`);
        let mob = mobileMQ.matches;
        const span = () => (work.length - 1) * step; // row travel from the first photograph to the last
        const clampMob = (v: number) => Math.max(-span(), Math.min(0, v));
        const onMode = () => {
          mob = mobileMQ.matches;
          dragOff = 0;
          dragV = 0;
        };
        mobileMQ.addEventListener("change", onMode);
        // the 1.3 keeps the old drag feel: the row moves a little faster than the finger or cursor
        const DRAG = 1.3;

        const onDown = (e: PointerEvent) => {
          down = true;
          lx = e.clientX;
          moved = 0;
          dragV = 0;
          // a tap has no hover before it: aim at what is under the finger
          const r = cv.getBoundingClientRect();
          pm.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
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
            dragOff += dx * DRAG;
            if (mob) dragOff = clampMob(dragOff);
          }
        };
        const onUp = () => {
          down = false;
          cv.classList.remove("grab");
          // click or tap → bring that photograph to the centre
          if (moved < 6 && hovered) {
            dragV = 0;
            const i = hovered.userData.i as number;
            if (mob) dragOff = -i * step;
            else dragOff -= wrap(i * step + dragOff); // the nearest way round
          }
        };
        // a phone that starts scrolling the page vertically takes the gesture over: no click, no glide
        const onCancel = () => {
          down = false;
          dragV = 0;
          cv.classList.remove("grab");
        };
        const onLeave = () => pm.set(-9, -9);
        cv.addEventListener("pointerdown", onDown);
        cv.addEventListener("pointermove", onMove);
        cv.addEventListener("pointerup", onUp);
        cv.addEventListener("pointercancel", onCancel);
        cv.addEventListener("pointerleave", onLeave);

        function wrap(v: number) {
          return ((((v + total / 2) % total) + total) % total) - total / 2;
        }
        const clamp1 = (x: number) => Math.max(-1, Math.min(1, x));

        let id = 0;
        const frame = (t: number) => {
          id = requestAnimationFrame(frame);
          if (!visible) return;
          // after a drag, the row glides on and slows down
          if (!down && Math.abs(dragV) > 0.3) {
            dragOff += dragV * DRAG;
            dragV *= 0.92;
            if (mob) {
              const c = clampMob(dragOff);
              if (c !== dragOff) dragV = 0; // stops dead at either end
              dragOff = c;
            }
          } else if (!down && mob) {
            // phones: once the glide is spent, settle on the nearest photograph
            dragV = 0;
            dragOff = clampMob(Math.round(dragOff / step) * step);
          }
          const prev = off;
          off += (dragOff - off) * 0.085;
          vel += (clamp1((off - prev) / 60) - vel) * 0.12;
          ray.setFromCamera(pm, cam);
          const hit = ray.intersectObjects(meshes)[0];
          hovered = hit ? (hit.object as InstanceType<typeof THREE.Mesh>) : null;
          meshes.forEach((m) => {
            const u = (m.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms,
              i = m.userData.i as number;
            // desktop loops round endlessly; phones run from the first photograph to the last
            const x = mob ? i * step + off : wrap(i * step + off);
            m.position.x = x;
            const n = Math.abs(x) / VW;
            // the enlarged photograph ends this far above the foot of the stage (work.css, responsive.css)
            m.position.y = -VH / 2 + (mob ? 40 : FOOT) + ch * 0.55;
            const sc = 1 + 0.1 * Math.max(0, 1 - n * 2.6);
            m.scale.set(cw * sc, ch * sc, 1);
            const h = m === hovered && !down ? 1 : 0;
            m.userData.hover += (h - m.userData.hover) * 0.08;
            u.uHover.value = m.userData.hover;
            if (hit && m === hovered && hit.uv) u.uMouse.value.copy(hit.uv);
            if (revealed && !m.userData.t0) m.userData.t0 = t;
            // the photograph fades in over its skeleton once loaded
            if (u.uTex.value && !m.userData.tLoad) m.userData.tLoad = t;
            if (m.userData.tLoad) u.uLoaded.value = ease2(clamp((t - m.userData.tLoad) / 700));
            if (m.userData.t0) {
              const dl = Math.min(n, 1) * 500 + i * 20;
              m.userData.rev = ease2(clamp((t - m.userData.t0 - dl) / 1300));
            }
            u.uReveal.value = m.userData.rev;
            u.uTime.value = t / 1000;
            u.uVel.value = vel;
            // phones: the centre card nearly fills the screen, so greying by distance across the screen would
            // reach its edges. Grey each card as a whole instead: none in the centre, full one card away.
            const g = clamp((Math.abs(x) / step - 0.15) / 0.7);
            u.uCardGrey.value = mob ? g * g * (3 - 2 * g) : -1;
            m.position.z = 40 * m.userData.hover;
          });
          renderer.render(scene, cam);
        };
        id = requestAnimationFrame(frame);

        cleanup = () => {
          cancelAnimationFrame(id);
          io.disconnect();
          removeEventListener("resize", size);
          cv.removeEventListener("pointerdown", onDown);
          cv.removeEventListener("pointermove", onMove);
          cv.removeEventListener("pointerup", onUp);
          cv.removeEventListener("pointercancel", onCancel);
          cv.removeEventListener("pointerleave", onLeave);
          mobileMQ.removeEventListener("change", onMode);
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
  }, []);

  return (
    <section className="work" id="work" aria-label="Selected Work">
      <div className="wtrack">
        <div className="wstage" ref={stageRef}>
          <div className="whead" ref={headRef}>
            <h2 className="ttl">Selected Work</h2>
          </div>
          <canvas ref={canvasRef} aria-label="Gallery of selected interiors. Drag to move through it." />
          <div className="wfoot">
            <span className="tag">Drag to explore</span>
          </div>
        </div>
      </div>
      <div className="gridfb">
        {work.map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="An interior by Beyond Spaces" loading="lazy" />
        ))}
      </div>
    </section>
  );
}
