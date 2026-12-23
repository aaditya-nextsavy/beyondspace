"use client";
/**
 * Privacy policy and Terms of use. A large Bodoni title, then a reading column; on desktop the contents
 * stay beside it and mark the section being read (tablet and phone: the contents sit above the text).
 */
import { useEffect, useState } from "react";
import type { LegalSection } from "@/content/legal";
import { useUI } from "@/lib/ui";

export default function LegalPage({ title, sections }: { title: string; sections: LegalSection[] }) {
  const { lenis } = useUI();
  const [active, setActive] = useState(sections[0].id);

  useEffect(() => {
    const track = () => {
      let cur = sections[0].id;
      sections.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.35) cur = s.id;
      });
      setActive(cur);
    };
    addEventListener("scroll", track, { passive: true });
    track();
    return () => removeEventListener("scroll", track);
  }, [sections]);

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + scrollY - 90;
    lenis.current ? lenis.current.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div className="doc">
      <header className="dhead">
        <h1>{title}</h1>
      </header>
      <div className="dgrid">
        <nav className="toc" aria-label="On this page">
          <span className="tag">On this page</span>
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={active === s.id ? "on" : undefined} onClick={jump(s.id)}>
              {s.title}
            </a>
          ))}
        </nav>
        <article className="prose">
          {sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2>{s.title}</h2>
              {s.body}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
