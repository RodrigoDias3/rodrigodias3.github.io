"use client";
import { useEffect, useRef } from "react";
import { photos, type PhotoId } from "@/content/site";
import { largest, srcSet } from "@/lib/asset";
import { Surface, swell } from "@/lib/surface";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";
import s from "./photo.module.css";

/**
 * A black and white photograph that fills with colour, like a tank. With a mouse
 * the level follows the cursor. Otherwise it rises as you scroll.
 */
export function Photo({ id, sizes, className }: { id: PhotoId; sizes: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = photos[id];
  const img = { src: largest(p.src, p.widths), srcSet: srcSet(p.src, p.widths), sizes, width: p.width, height: p.height, loading: "lazy" as const, decoding: "async" as const };

  useEffect(() => {
    const box = ref.current!;
    const full = box.querySelector<HTMLElement>("[data-colour]")!;
    if (prefersStill()) {
      full.style.clipPath = "none";
      return;
    }
    const water = new Surface(48);
    let level = 1, target = 1, over = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = box.getBoundingClientRect();
      over = true;
      target = Math.max(0, (e.clientY - r.top) / r.height - 0.04);
      water.disturb((e.clientX - r.left) / r.width, Math.max(-1.4, Math.min(1.4, e.movementY * 0.08)), 3);
    };
    const leave = () => (over = false);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    const stop = onTickWhileVisible(box, (t, dt) => {
      const r = box.getBoundingClientRect();
      if (!over) target = Math.max(-0.08, Math.min(1.05, (r.top + r.height * 0.5) / innerHeight * 1.7 - 0.5));
      level += (target - level) * Math.min(1, dt * 6);
      water.step(dt);
      let d = "polygon(0 100%";
      for (let i = 0; i <= 24; i++) {
        const y = level * r.height + swell(i * 34, t, 5) + water.at(i / 24);
        d += `,${((i / 24) * 100).toFixed(2)}% ${y.toFixed(1)}px`;
      }
      full.style.clipPath = `${d},100% 100%)`;
    });
    return () => {
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
      stop();
    };
  }, []);

  return (
    <div ref={ref} className={`${s.photo} ${className ?? ""}`}>
      {/* eslint-disable @next/next/no-img-element -- static export with its own srcset */}
      <img {...img} alt={p.alt} className={s.grey} />
      <img {...img} alt="" className={s.colour} data-colour="" />
    </div>
  );
}
