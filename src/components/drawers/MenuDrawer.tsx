"use client";
/** Phones only (the Menu link is hidden from 768px up). Section links, then the two key actions. */
import { sections } from "@/content/site";
import { useUI } from "@/lib/ui";
import Link from "next/link";
import { Roll } from "../Roll";
import Drawer from "./Drawer";

export default function MenuDrawer() {
  const { enquire, openDrawer, scrollToSection } = useUI();
  return (
    <Drawer id="menu" label="Menu" className="menu" bodyClassName="mbody" withContact>
      <nav className="mlinks" aria-label="Sections">
        {sections.map((s) => (
          <a
            key={s.id}
            className="dr"
            href={`#${s.id}`}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(s.id);
            }}
          >
            <Roll>{s.label}</Roll>
          </a>
        ))}
      </nav>
      <div className="mfootl dr">
        <button className="lk" type="button" onClick={() => enquire("General Enquiry")}>
          Start an enquiry
        </button>
        <button className="lk" type="button" onClick={() => openDrawer("story")}>
          Read the story
        </button>
      </div>
      <div className="mlegal tag dr">
        <Link href="/privacy">Privacy policy</Link>
        <Link href="/terms">Terms of use</Link>
      </div>
    </Drawer>
  );
}
