"use client";
import { useMasks } from "@/lib/festive/found";
import { MaskArt } from "./MaskArt";
import s from "./season.module.css";

/** Worn by the ball at Carnival: a jester's cap, and the latest mask. */
export function Costume() {
  const mask = useMasks().at(-1);
  return (
    <>
      <JesterCap />
      {mask && <MaskArt key={mask} id={mask} size={36} className={s.worn} />}
    </>
  );
}

export function JesterCap() {
  return (
    <svg viewBox="0 0 48 40" width="42" height="35">
      <path d="M9 32Q8 16 24 14 14 3 3 14q-1 8 6 18Z" fill="#8d63ff" />
      <path d="M39 32q1-16-15-18Q34 3 45 14q1 8-6 18Z" fill="#1fb866" />
      <path d="M12 33Q12 14 25 3q11 11 11 30-12-6-24 0Z" fill="#ff4b5c" />
      <path d="M8 32q16-7 32 0" fill="none" stroke="#ffc21a" strokeWidth="4" strokeLinecap="round" />
      <g fill="#ffd95e" stroke="#7a5200"><circle cx="3.5" cy="15.5" r="3" /><circle cx="44.5" cy="15.5" r="3" /><circle cx="25" cy="3.7" r="3" /></g>
    </svg>
  );
}
