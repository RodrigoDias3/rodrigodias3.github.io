"use client";
import { useEffect, useRef } from "react";
import { baubles, bunches, finale, raisins, useBunches } from "@/lib/festive/found";
import { isSeason } from "@/lib/season";
import { Raisin } from "./Raisins";
import s from "./season.module.css";

const at = (hour: number, r: number) => [160 + Math.sin((hour * Math.PI) / 6) * r, 160 - Math.cos((hour * Math.PI) / 6) * r] as const;

/** One raisin for each stroke of midnight. The hands get there when all twelve are in. */
export function Clock() {
  const ref = useRef<SVGSVGElement>(null);
  const n = raisins(useBunches()), full = n === 12;

  useEffect(() => {
    if (!full || !isSeason("newyear")) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      setTimeout(finale, 900);
    }, { threshold: 0.6 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [full]);

  return (
    <svg ref={ref} className={`${s.tree} ${s.clock}`} data-only="newyear" data-done={full || undefined} viewBox="0 0 320 320" role="img" aria-label={full ? "Clock at midnight, with all twelve raisins" : `Clock before midnight, with ${n} of 12 raisins`}>
      <circle cx="160" cy="160" r="154" fill="#0a1613" />
      <circle cx="160" cy="160" r="141" fill="#edf1e6" />
      {Array.from({ length: 60 }, (_, i) => i % 5 > 0 && <path key={i} d="M160 26v7" stroke="#0a1613" strokeWidth="1.5" transform={`rotate(${i * 6} 160 160)`} />)}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = at(i + 1, 112);
        return i < n ? (
          <g key={i} transform={`translate(${(x - 14).toFixed(1)} ${(y - 17).toFixed(1)}) scale(1.4)`}><g className={s.hung}><Raisin /></g></g>
        ) : (
          <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="13" fill="none" stroke="#40534c" strokeWidth="1.8" strokeDasharray="4 5" />
        );
      })}
      <g className={s.hand} style={{ rotate: `${330 + n * 2.5}deg` }}><path d="M160 170V98" stroke="#0a1613" strokeWidth="11" strokeLinecap="round" /></g>
      <g className={s.hand} style={{ rotate: `${n * 30}deg` }}><path d="M160 174V66" stroke="#0a1613" strokeWidth="6" strokeLinecap="round" /></g>
      <circle cx="160" cy="160" r="9" fill="#d2ff3a" stroke="#0a1613" strokeWidth="4" />
    </svg>
  );
}

/** Explains the custom, and says where the rest of the raisins are. */
export function ClockNote() {
  const found = useBunches();
  const missing = baubles.filter((b) => !found.includes(b.id)), left = missing.reduce((n, b) => n + bunches[b.id], 0);
  return (
    <p className={s.note} data-only="newyear">
      {left === 0 ? "Twelve raisins, twelve wishes. Happy new year." : (
        <>
          In Portugal we eat twelve raisins at midnight, one for each wish. {left === 12 ? "They hang" : `${left} still hang`} at the top of{" "}
          {missing.map((b, i) => (
            <span key={b.id}>{i > 0 && (i === missing.length - 1 ? " and " : ", ")}<a href={`#${b.id}`}>{b.label}</a></span>
          ))}.
        </>
      )}
    </p>
  );
}
