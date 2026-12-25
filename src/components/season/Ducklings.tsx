"use client";
import { useEffect, useRef, useState } from "react";
import { baubles, useEggs } from "@/lib/festive/found";
import { menuHeight, waterline } from "@/lib/festive/float";
import { pool } from "@/lib/pool";
import { isSeason } from "@/lib/season";
import { onTick, prefersStill } from "@/lib/ticker";
import s from "./season.module.css";

const GAP = 27, SIZE = 30;

/** One for each egg that hatched. They swim in a line behind the ball, wherever it goes. */
export function Ducklings() {
  const hatched = useEggs().length;
  const [all, setAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const swim = useRef<{ x: number; dip: number; rise: number; face: number }[]>([]);
  const count = all ? baubles.length : hatched;

  useEffect(() => {
    if (!isSeason("easter") || !new URLSearchParams(location.search).has("ducklings")) return;
    const show = setTimeout(() => setAll(true), 1500);
    return () => clearTimeout(show);
  }, []);

  useEffect(() => {
    if (!count || !isSeason("easter")) return;
    const ducks = [...ref.current!.children] as HTMLElement[], level = waterline(menuHeight());
    const still = prefersStill(), side = pool.ballX > innerWidth / 2 ? -1 : 1;
    const draw = (t: number, dt: number) => {
      let lead = pool.ballX, gap = GAP + 8;
      ducks.forEach((el, i) => {
        // A new one comes up from under the water, next to the last in line.
        const d = (swim.current[i] ??= { x: lead + side * gap, dip: still ? 0 : 34, rise: still ? 0 : -150, face: -side });
        const from = d.x, away = d.x - lead;
        if (Math.abs(away) > gap) d.x += (lead + Math.sign(away) * gap - d.x) * (still ? 1 : 1 - Math.exp(-7 * dt));
        d.x = Math.max(SIZE / 2, Math.min(innerWidth - SIZE / 2, d.x));
        if (Math.abs(d.x - from) > 0.25) d.face = Math.sign(d.x - from);
        d.rise = (d.rise - d.dip * 60 * dt) * Math.exp(-4 * dt);
        d.dip += d.rise * dt;
        const y = level(d.x, t) + d.dip + Math.sin(t * 2.6 + i) * 1.2, tilt = Math.atan2(level(d.x + 12, t) - level(d.x - 12, t), 24) * 40 + Math.sin(t * 5 + i * 1.7) * 3;
        el.style.transform = `translate(${(d.x - SIZE / 2).toFixed(1)}px,${(y - SIZE * 0.8).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scaleX(${d.face})`;
        lead = d.x;
        gap = GAP;
      });
    };
    if (!still) return onTick(draw);
    const place = () => requestAnimationFrame(() => draw(2, 0));
    place();
    addEventListener("scroll", place, { passive: true });
    return () => removeEventListener("scroll", place);
  }, [count]);

  return (
    <div ref={ref} className={s.ducklings} data-only="easter" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} viewBox="0 0 40 40" width={SIZE} height={SIZE}>
          <path d="M3 22q4 2 8-1 2-3 8-3h9q8 1 8 8 0 10-15 10Q5 36 3 22Z" fill="#ffd22e" />
          <circle cx="28" cy="13" r="9" fill="#ffd22e" /><path d="M27 4q0-4 4-4-1 2 0 4" fill="#ffd22e" />
          <path d="M36 12q5 0 4 3-1 3-6 2Z" fill="#ff7a2f" /><circle cx="31" cy="11" r="1.9" fill="#0a1613" />
          <path d="M12 24q8-4 13 1-3 7-9 6-4-2-4-7Z" fill="#f0ae00" />
        </svg>
      ))}
    </div>
  );
}
