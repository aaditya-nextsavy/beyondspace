"use client";
/** About Krupa Shah. Rooms turn inside the monogram while the drawer is open. */
import { useEffect, useState } from "react";
import { story } from "@/content/site";
import { useUI } from "@/lib/ui";
import { img as sized } from "@/lib/img";
import { useAfterLoad } from "@/lib/useAfterLoad";
import Drawer from "./Drawer";

export default function StoryDrawer() {
  const { drawer, enquire } = useUI();
  const [img, setImg] = useState(0);
  // the monogram's rooms load once the page is idle, or as soon as the drawer opens
  const ready = useAfterLoad() || drawer === "story";
  useEffect(() => {
    if (drawer !== "story") return;
    const t = setInterval(() => setImg((i) => (i + 1) % story.lensImages.length), 1100);
    return () => clearInterval(t);
  }, [drawer]);

  return (
    <Drawer id="story" label="About" bodyClassName="story">
      <div className="dlens dr" aria-hidden="true">
        {story.lensImages.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} className={i === img ? "on" : undefined} {...(ready ? sized(src, "120px") : {})} alt="" />
        ))}
      </div>
      <h2 className="dr">
        {story.heading[0]}
        <br />
        {story.heading[1]}
      </h2>
      <div className="meta tag dr">
        {story.meta.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <p className="lead dr">
        {story.lead[0]} <br />
        {story.lead[1]}
      </p>
      <div className="body dr">
        {story.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <div className="ch dr">
        <h3>{story.chapter}</h3>
      </div>
      <div className="body dr">
        {story.chapterBody.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <div className="close dr">
        <div className="sig">
          {story.signature.name}
          <small className="tag">{story.signature.role}</small>
        </div>
        <button className="lk" type="button" onClick={() => enquire("Interior & Spatial Design")}>
          Discuss your project
        </button>
      </div>
    </Drawer>
  );
}
