"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { Lines } from "@/components/ui/Lines";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { interests, places, tools } from "@/content/tools";
import { prefersStill } from "@/lib/ticker";
import s from "./tools.module.css";

/** Pick a place: what I used there comes up, everything else goes under. */
export function Tools() {
  const [id, setId] = useState<string>("vodafone");
  const tank = useRef<HTMLDivElement>(null);
  const before = useRef(new Map<string, DOMRect>());
  const place = places.find((p) => p.id === id)!;
  const used = new Set<string>(place.tools);
  const words = () => [...tank.current!.querySelectorAll<HTMLElement>("[data-tool]")];

  const pick = (next: string) => {
    before.current = new Map(words().map((el) => [el.dataset.tool!, el.getBoundingClientRect()]));
    setId(next);
  };

  // Every word starts where it was and swims to where it now belongs.
  useLayoutEffect(() => {
    if (!before.current.size || prefersStill()) return;
    words().forEach((el, i) => {
      const from = before.current.get(el.dataset.tool!), to = el.getBoundingClientRect();
      if (!from) return;
      const up = from.top > to.top;
      el.animate(
        [{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.height / to.height})` }, { transform: "none" }],
        { duration: 900, delay: (i % 9) * 22, fill: "backwards", easing: up ? "cubic-bezier(.3,1.5,.5,1)" : "cubic-bezier(.5,0,.2,1)" },
      );
    });
    before.current.clear();
  }, [id]);

  const list = (lit: boolean) => tools.filter((t) => used.has(t) === lit).map((t) => <li key={t} data-tool={t}><span>{t}</span></li>);
  return (
    <section id="tools" className={s.tools} aria-labelledby="tools-title">
      <WaveEdge color="var(--deep)" />
      <div className="wrap">
        <Lines text="Every tool here has a place I used it." id="tools-title" className={s.heading} />
        <div className={s.places} role="group" aria-label="Show the tools used at">
          {places.map((p) => (
            <button key={p.id} type="button" aria-pressed={id === p.id} onClick={() => pick(p.id)}>{p.label}</button>
          ))}
        </div>
      </div>
      <div ref={tank}>
        <div className={`wrap ${s.air}`}>
          <ul className={s.afloat} aria-label={`Used at ${place.label}`}>{list(true)}</ul>
        </div>
        <div className={`on-lime ${s.water}`}>
          <WaveEdge color="var(--lime)" />
          <div className="wrap">
            <ul className={s.sunk} aria-label="Used in the other places">{list(false)}</ul>
            <p className={s.interests}>What I read about when nobody asks me to: {interests.map((i) => i.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
