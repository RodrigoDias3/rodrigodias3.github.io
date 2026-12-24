"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { small, type Small } from "@/content/projects";
import { asset } from "@/lib/asset";
import s from "./work.module.css";

export function SmallWorks() {
  const box = useRef<HTMLDivElement>(null);
  const [shown, show] = useState<Small["image"]>();
  const [on, setOn] = useState(false);
  /** Keeps the picture beside the pointer but never over the row it belongs to. */
  const follow = (e: React.PointerEvent) => {
    const row = (e.target as Element).closest("li")?.getBoundingClientRect();
    if (e.pointerType !== "mouse" || !box.current || !row) return;
    const x = innerWidth * 0.62 + e.clientX * 0.08, y = row.top > 250 ? row.top - 238 : row.bottom + 8;
    box.current.style.transform = `translate(${x}px,${y}px)`;
  };
  return (
    <div className={`wrap ${s.small}`} onPointerMove={follow} onPointerLeave={() => setOn(false)}>
      <h3>And some smaller ones</h3>
      <ul>
        {small.map((w) => {
          const row = (
            <>
              <b>{w.name}</b>
              <span>{w.what}</span>
              <span>{w.with}</span>
              {w.page && <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
              {w.href && <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
            </>
          );
          return (
            <li key={w.name} onPointerEnter={() => { if (w.image) show(w.image); setOn(Boolean(w.image)); }}>
              {w.page ? <Link className={s.row} href={`/work/${w.page}/`}>{row}</Link> : w.href ? <a className={s.row} href={w.href}>{row}</a> : <div className={s.row}>{row}</div>}
            </li>
          );
        })}
      </ul>
      <div ref={box} className={s.preview} data-on={on || undefined} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
        {shown && <img src={asset(`/img/${shown.src}-1000.webp`)} width={shown.width} height={shown.height} alt="" />}
      </div>
    </div>
  );
}
