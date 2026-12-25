"use client";
import { useState } from "react";
import { Bauble } from "@/components/season/Bauble";
import { Egg } from "@/components/season/Egg";
import { Mask } from "@/components/season/Mask";
import { Raisins } from "@/components/season/Raisins";
import { Bunting } from "@/components/season/Bunting";
import { Lights } from "@/components/season/Lights";
import { Lines } from "@/components/ui/Lines";
import { Vine } from "@/components/season/Vine";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { interests, places, tools } from "@/content/tools";
import s from "./tools.module.css";

export function Tools() {
  const [place, setPlace] = useState<string>("vodafone");
  const lit = new Set<string>(places.find((p) => p.id === place)?.tools ?? tools);
  return (
    <section id="tools" className={s.tools} aria-labelledby="tools-title">
      <WaveEdge color="var(--deep)" />
      <Lights season="christmas" />
      <Lights season="newyear" />
      <Bunting />
      <Vine />
      <Bauble id="tools" />
      <Raisins id="tools" />
      <Mask id="tools" />
      <Egg id="tools" />
      <div className="wrap">
        <Lines text="Every tool here has a place I used it." id="tools-title" className={s.heading} />
        <div className={s.places} role="group" aria-label="Show the tools used at">
          {places.map((p) => (
            <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => setPlace(p.id)}>{p.label}</button>
          ))}
          <button type="button" aria-pressed={place === "all"} onClick={() => setPlace("all")}>Everything</button>
        </div>
        <ul className={s.list}>
          {tools.map((t) => <li key={t} data-on={lit.has(t) || undefined} aria-hidden={!lit.has(t)}>{t}</li>)}
        </ul>
        <p className={s.interests} data-rise="">What I read about when nobody asks me to: {interests.map((i) => i.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>
      </div>
    </section>
  );
}
