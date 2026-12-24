"use client";
/**
 * Footer: the facade again. "Beyond" top-left and "Spaces" bottom-right rise in letter by letter
 * when the footer comes into view; rooms turn inside a small monogram; the studio clock runs in IST.
 * Phones: a single column (word, studio card, contact rows, link columns, word, base line).
 */
import { useEffect, useRef, useState } from "react";
import { contact, footer, sections } from "@/content/site";
import { useUI } from "@/lib/ui";
import { img } from "@/lib/img";
import Link from "next/link";
import { Roll } from "./Roll";

const Word = ({ text, className, delay }: { text: string; className: string; delay: number }) => (
  <span className={`word ${className}`} aria-hidden="true">
    {[...text].map((c, i) => (
      <i key={i} style={{ transitionDelay: `${delay + i * 0.06}s` }}>
        {c}
      </i>
    ))}
  </span>
);

export default function Footer() {
  const { enquire, scrollToSection } = useUI();
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [lens, setLens] = useState(0);
  const [time, setTime] = useState("");

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setInView(true)), {
      threshold: 0.35,
    });
    io.observe(ref.current!);
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: contact.timeZone });
    const tick = () => setTime(`${fmt.format(new Date())} IST`);
    tick();
    const t1 = setInterval(tick, 15000);
    const t2 = setInterval(() => setLens((i) => (i + 1) % footer.lensImages.length), 1100);
    return () => {
      io.disconnect();
      clearInterval(t1);
      clearInterval(t2);
    };
  }, []);

  const jump = (id: Parameters<typeof scrollToSection>[0]) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <footer className={`mfoot${inView ? " in" : ""}`} aria-label="Contact" ref={ref}>
      <Word text="Beyond" className="w1" delay={0} />
      <nav className="mrule" aria-label="Contact">
        <a href={`mailto:${contact.email}`}>
          <Roll>{contact.email}</Roll>
        </a>
        <a href={contact.phoneHref}>
          <Roll>{contact.phoneDisplay}</Roll>
        </a>
        <span>{contact.address}</span>
        <a href={contact.social.instagram}>
          <Roll>Instagram</Roll>
        </a>
        <a href={contact.whatsapp} target="_blank" rel="noopener">
          <Roll>WhatsApp</Roll>
        </a>
      </nav>
      <div className="fcard">
        <div className="flens" aria-hidden="true">
          {footer.lensImages.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} className={i === lens ? "on" : undefined} {...img(src, "96px")} alt="" loading="lazy" />
          ))}
        </div>
        <p>{footer.line}</p>
        <span className="tag fclock">
          <i />
          <span>Studio time</span>
          <span className="ftime">{time}</span>
        </span>
      </div>
      <div className="fcols">
        <div>
          <span className="tag">Studio</span>
          <a href="#studio" onClick={jump("studio")}>
            About
          </a>
          {sections
            .filter((s) => s.id !== "studio")
            .map((s) => (
              <a key={s.id} href={`#${s.id}`} onClick={jump(s.id)}>
                {s.label}
              </a>
            ))}
        </div>
        <div>
          <span className="tag">Enquire</span>
          {footer.enquire.map((l) => (
            <button key={l.label} type="button" onClick={() => enquire(l.reason)}>
              {l.label}
            </button>
          ))}
        </div>
        <div>
          <span className="tag">Follow</span>
          <a href={contact.social.instagram}>Instagram</a>
          <a href={contact.social.linkedin}>LinkedIn</a>
          <a href={contact.social.pinterest}>Pinterest</a>
        </div>
      </div>
      <Word text="Spaces" className="w2" delay={0.15} />
      <div className="mbase">
        <span>© {new Date().getFullYear()} Beyond Spaces · Interior &amp; spatial design</span>
        <span className="mlegal">
          <Link href="/privacy">
            <Roll>Privacy policy</Roll>
          </Link>
          <Link href="/terms">
            <Roll>Terms of use</Roll>
          </Link>
        </span>
        <a href="#top" className="totop" onClick={jump("top")}>
          <Roll>Back to top</Roll>
        </a>
      </div>
    </footer>
  );
}
