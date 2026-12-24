"use client";
import { useEffect, useRef, useState } from "react";
import { baubles, collect, useFound, type BaubleId } from "@/lib/christmas/found";
import { pool } from "@/lib/pool";
import { isSeason } from "@/lib/season";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";
import { BaubleArt } from "./BaubleArt";
import s from "./christmas.module.css";

/** Hangs from the top of a section and swings as the page moves. Take it and it drops into the water. */
export function Bauble({ id }: { id: BaubleId }) {
  const ref = useRef<HTMLDivElement>(null);
  const found = useFound().includes(id);
  const [falling, setFalling] = useState(false);
  const label = baubles.find((b) => b.id === id)!.label;

  useEffect(() => {
    const el = ref.current!;
    if (!isSeason("christmas") || prefersStill()) return;
    let angle = 0, speed = 0, last = scrollY;
    const nudge = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.bottom + 23) < 60) speed += Math.max(-30, Math.min(30, e.movementX * 2.5));
    };
    addEventListener("pointermove", nudge, { passive: true });
    const stop = onTickWhileVisible(el, (t, dt) => {
      const by = scrollY - last;
      last = scrollY;
      speed += Math.max(-9, Math.min(9, by * 0.35)) + Math.sin(t * 1.1) * 0.12;
      speed = (speed - angle * 14 * dt) * Math.exp(-0.7 * dt);
      angle = Math.max(-38, Math.min(38, angle + speed * dt));
      el.style.rotate = `${angle.toFixed(2)}deg`;
    });
    return () => {
      removeEventListener("pointermove", nudge);
      stop();
    };
  }, []);

  const take = (e: React.MouseEvent<HTMLButtonElement>) => {
    const art = e.currentTarget.firstElementChild!, r = art.getBoundingClientRect();
    if (prefersStill()) return collect(id);
    setFalling(true);
    const drop = art.cloneNode(true) as SVGElement;
    Object.assign(drop.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, zIndex: "19", pointerEvents: "none" });
    document.body.appendChild(drop);
    const way = Math.max(40, innerHeight - r.top - 30);
    drop.animate([{ transform: "none" }, { transform: `translateY(${way}px) rotate(50deg)` }], { duration: 260 + Math.sqrt(way) * 17, easing: "cubic-bezier(.5,0,.9,.6)" }).finished.finally(() => {
      drop.remove();
      pool.drop?.((r.left + r.width / 2) / innerWidth);
      collect(id);
    });
  };

  return (
    <div ref={ref} className={s.bauble} data-only="christmas" data-taken={found || falling || undefined}>
      <span className={s.thread} />
      {!found && (
        <button type="button" onClick={take} disabled={falling} aria-label={`Take the bauble from ${label} for the tree`}>
          <svg viewBox="0 0 40 46" width="40" height="46" aria-hidden="true"><BaubleArt id={id} /></svg>
        </button>
      )}
    </div>
  );
}
