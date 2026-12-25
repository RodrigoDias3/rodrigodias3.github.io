"use client";
import { useState } from "react";
import { Lines } from "@/components/ui/Lines";
import { Clock, ClockNote } from "@/components/season/Clock";
import { EggNote, EggPaint } from "@/components/season/EggPaint";
import { MaskNote, MaskStand } from "@/components/season/MaskStand";
import { StopSwitch } from "@/components/season/StopSwitch";
import { Tree, TreeNote } from "@/components/season/Tree";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { greetings, seasons } from "@/content/seasons";
import { contact, site } from "@/content/site";
import s from "./contact.module.css";

export function Contact() {
  const [copied, setCopied] = useState(false);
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
    <section id="contact" className={`on-lime ${s.contact}`} aria-labelledby="contact-title">
      <WaveEdge color="var(--lime)" floats="contact" />
      <div className={`wrap ${s.inner}`}>
        <Lines text={contact.heading} id="contact-title" className={s.heading} />
        <div className={s.row}>
          <div>
            <p className={s.body}>{contact.body}</p>
            <TreeNote />
            <ClockNote />
            <MaskNote />
            <EggNote />
          </div>
          <div>
            <a className={s.email} href={`mailto:${site.email}`}>{site.email}</a>
            <ul className={s.links}>
              <li><button type="button" onClick={copy}><span aria-live="polite">{copied ? "Copied" : "Copy email"}</span></button></li>
              <li><a href={site.linkedin}>LinkedIn</a></li>
              <li><a href={site.github}>GitHub</a></li>
            </ul>
          </div>
        </div>
        <Tree />
        <Clock />
        <MaskStand />
        <EggPaint />
        <footer className={s.footer}>
          <p>{site.name}, {site.location}</p>
          {seasons.map(({ id }) => <p key={id} data-only={id}>{greetings[id]} <StopSwitch season={id} /></p>)}
          <p>The water is one line of springs, written for this site.</p>
          <a href="#top">Back to the surface</a>
        </footer>
      </div>
    </section>
  );
}
