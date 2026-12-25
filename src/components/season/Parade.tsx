"use client";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { baubles, finale } from "@/lib/festive/found";
import { pool } from "@/lib/pool";
import { isSeason } from "@/lib/season";
import { swell } from "@/lib/surface";
import { onTick, prefersStill } from "@/lib/ticker";
import { JesterCap } from "./Costume";
import { MaskArt } from "./MaskArt";
import s from "./season.module.css";

/** Five balls in their masks, dancing across the water from one side of the screen to the other. */
export function Parade() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!isSeason("carnival") || prefersStill()) return;
    const start = () => setOn(true);
    addEventListener("festive:parade", start);
    const wanted = new URLSearchParams(location.search).has("parade") ? setTimeout(start, 2500) : undefined;
    return () => {
      removeEventListener("festive:parade", start);
      clearTimeout(wanted);
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    finale();
    const floats = [...ref.current!.children] as HTMLElement[], size = floats[0]!.offsetWidth, gap = size * 1.75;
    const menu = document.querySelector<HTMLElement>("nav[aria-label=Main]")!.offsetHeight;
    let way = -size, wake = 0;
    return onTick((t, dt) => {
      way += dt * Math.max(120, innerWidth / 8);
      // Where the water fills the screen its line is too high up for hats, so they stay on the menu.
      const surface = (x: number) => {
        const top = pool.top(x, t) ?? Infinity;
        return Math.min(innerHeight - menu + swell(x, t, 4), top < size * 2.5 ? Infinity : top);
      };
      floats.forEach((el, i) => {
        const x = way - i * gap, hop = Math.abs(Math.sin(t * 3.4 + i * 0.9));
        const lean = Math.atan2(surface(x + 20) - surface(x - 20), 40) * 57 + Math.sin(t * 3.4 + i * 0.9) * 13;
        el.style.transform = `translate(${(x - size / 2).toFixed(1)}px,${(surface(x) - size * 0.78 - hop * size * 0.42).toFixed(1)}px) rotate(${lean.toFixed(1)}deg)`;
      });
      wake -= dt;
      if (wake < 0 && way < innerWidth) {
        wake = 0.35;
        pool.drop?.(way / innerWidth);
      }
      if (way - floats.length * gap > innerWidth) setOn(false);
    });
  }, [on]);

  if (!on) return null;
  return (
    <div ref={ref} className={s.parade} aria-hidden="true">
      {baubles.map(({ id }) => (
        <div key={id}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already loaded for the navigation */}
          <img src={asset("/img/ball-224.webp")} alt="" />
          <JesterCap />
          <MaskArt id={id} />
        </div>
      ))}
    </div>
  );
}
