"use client";
import { useEffect, useRef, useState } from "react";
import { Lines } from "@/components/ui/Lines";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { contact, site } from "@/content/site";
import { pool, type Shot } from "@/lib/pool";
import { Goal, goalShape } from "./Goal";
import s from "./contact.module.css";

export function Contact() {
  const sky = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [shot, setShot] = useState<Shot>();

  useEffect(() => {
    const goal = sky.current!.querySelector<SVGElement>("[data-goal]")!;
    pool.game = {
      box: () => {
        const r = goal.getBoundingClientRect();
        if (r.bottom < 60 || r.bottom > innerHeight) return null;
        return { mouth: r.left + r.width * goalShape.mouth, back: r.left + r.width * goalShape.back, top: r.top + r.height * goalShape.top };
      },
      spot: () => innerWidth * (innerWidth < 800 ? 0.2 : 0.36),
      onShot: (result) => {
        setShot(result);
        if (result === "goal") goal.animate([{ transform: "none" }, { transform: "skewX(-5deg) scaleX(1.05)" }, { transform: "skewX(2deg)" }, { transform: "none" }], { duration: 700, easing: "ease-out" });
      },
    };
    return () => { pool.game = undefined; };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      location.href = `mailto:${site.email}`;
    }
  };
  return (
    <section id="contact" className={s.contact} aria-labelledby="contact-title">
      <div ref={sky} className={s.sky}>
        <div className={`wrap ${s.top}`}>
          <Lines text={contact.heading} id="contact-title" className={s.heading} />
          <div className={s.game}>
            <p aria-live="polite" data-shot={shot}>{shot ? contact.game[shot] : contact.game.hint}</p>
            <button type="button" onClick={() => pool.shoot?.()}>{contact.game.button}</button>
          </div>
        </div>
        <Goal />
      </div>
      <div className={`on-lime ${s.water}`}>
        <WaveEdge color="var(--lime)" floats="contact" />
        <div className={`wrap ${s.inner}`}>
          <div className={s.row}>
            <p className={s.body}>{contact.body}</p>
            <div>
              <a className={s.email} href={`mailto:${site.email}`}>{site.email}</a>
              <ul className={s.links}>
                <li><button type="button" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy email"}</span></button></li>
                <li><a href={site.linkedin}>LinkedIn</a></li>
                <li><a href={site.github}>GitHub</a></li>
              </ul>
            </div>
          </div>
          <footer className={s.footer}>
            <p>{site.name}, {site.location}</p>
            <p>The water is one line of springs, written for this site.</p>
            <a href="#top">Back to the surface</a>
          </footer>
        </div>
      </div>
    </section>
  );
}
