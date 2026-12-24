"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { emWidth } from "@/lib/fit";
import { Surface, swell } from "@/lib/surface";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";
import s from "./afloat.module.css";

/**
 * A name whose letters float side by side. It fills its line at any width, and on a
 * phone every word gets a line of its own. Crossing it with the pointer makes waves.
 */
export function Afloat({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    if (prefersStill()) return;
    const box = ref.current!;
    const letters = [...box.querySelectorAll<HTMLElement>("i")];
    const water = new Surface(60, 0.014, 0.02);
    let at: number[] = [], left = 0, width = 1;
    const measure = () => {
      const r = box.getBoundingClientRect();
      left = r.left;
      width = r.width;
      at = letters.map((l) => l.offsetLeft + l.offsetWidth / 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const move = (e: PointerEvent) => {
      const push = Math.min(6, Math.hypot(e.movementX, e.movementY) * 0.22);
      water.disturb((e.clientX - left) / width, Math.sign(e.movementY || 1) * push, 3);
    };
    box.addEventListener("pointermove", move);
    let last = scrollY;
    const stop = onTickWhileVisible(box, (t, dt) => {
      const by = scrollY - last;
      last = scrollY;
      if (Math.abs(by) > 2) water.disturb(Math.random(), Math.max(-2, Math.min(2, by * 0.04)), 5);
      water.step(dt);
      const height = (x: number) => swell(x + left, t, 7) + water.at(x / width);
      letters.forEach((l, i) => {
        const x = at[i]!;
        const tilt = Math.max(-9, Math.min(9, (height(x + 24) - height(x - 24)) * 0.55));
        l.style.transform = `translateY(${height(x).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
      });
    });
    return () => {
      stop();
      ro.disconnect();
      box.removeEventListener("pointermove", move);
    };
  }, []);

  const size = { "--line": emWidth(text), "--word": Math.max(...words.map(emWidth)) } as CSSProperties;
  return (
    <span ref={ref} className={`${s.box} ${className ?? ""}`} style={size}>
      <span className="sr">{text}</span>
      <span className={s.letters} aria-hidden="true">
        {words.map((w, i) => <span key={i}>{[...w].map((c, k) => <i key={k}>{c}</i>)}</span>)}
      </span>
    </span>
  );
}
