"use client";
import { useEffect, useRef } from "react";
import { pool } from "@/lib/pool";
import { Surface, swell } from "@/lib/surface";
import { onTickWhileVisible } from "@/lib/ticker";
import s from "./about.module.css";

const STEP = 14;

/**
 * One length of the pool. Scrolling down swims sideways: words and people float on
 * the surface, what they have to say is under it. Without motion, or on a very low
 * screen, the same panels are simply stacked.
 */
export function Lane({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lane = ref.current!;
    if (!matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 521px)").matches) return;
    const stage = lane.querySelector<HTMLElement>("[data-stage]")!;
    const path = lane.querySelector("path")!;
    const line = lane.querySelector<HTMLElement>("[data-line]")!;
    const moving = [...lane.querySelectorAll<HTMLElement>("[data-moves]")];
    const floating = [...lane.querySelectorAll<HTMLElement>("[data-floats]")];
    const water = new Surface(110);
    const texts = moving.filter((m) => m.tagName === "P");
    let at: { x: number; w: number }[] = [];
    let stay: { left: number; most: number }[] = [];
    let w = 0, h = 0, rest = 0, travel = 0, x = 0, level = 0, last = scrollY;

    const measure = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      rest = line.offsetTop;
      travel = lane.offsetHeight - h;
      at = floating.map((f) => {
        let left = 0;
        for (let e: HTMLElement | null = f; e && e !== stage; e = e.offsetParent as HTMLElement | null) left += e.offsetLeft;
        return { x: left + f.offsetWidth / 2, w: f.offsetWidth };
      });
      stay = texts.map((m) => {
        const panel = m.parentElement!;
        return { left: panel.offsetLeft + m.offsetLeft, most: panel.offsetWidth - m.offsetLeft - m.offsetWidth - w * 0.1 };
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(lane);
    document.fonts.ready.then(measure);

    const height = (px: number, t: number) => level + swell(px, t, 10) + water.at(px / w);
    pool.set("about", {
      ball: innerWidth < 800 ? 24 : 32,
      splash: (px, force) => water.disturb(px, force, 5),
      level: (px, t) => {
        const y = stage.getBoundingClientRect().top + height(px, t);
        return y > 44 && y < innerHeight ? y : null;
      },
      steer: (goal, r) => {
        for (const [i, f] of floating.entries()) {
          if (f.dataset.floats !== "person") continue;
          const { x: fx, w: fw } = at[i]!, from = fx - x - fw / 2 - r, to = fx - x + fw / 2 + r;
          if (goal > from && goal < to) return Math.max(-3 * r, from);
        }
        return goal;
      },
    });

    const move = (e: PointerEvent) => {
      const y = e.clientY - stage.getBoundingClientRect().top;
      const near = 1 - Math.min(1, Math.abs(y - level) / 160);
      if (near > 0) water.disturb(e.clientX / w, Math.max(-3, Math.min(3, e.movementY * 0.14)) * near, 5);
    };
    stage.addEventListener("pointermove", move);

    const stop = onTickWhileVisible(lane, (t, dt) => {
      const by = scrollY - last;
      last = scrollY;
      // Swimming pushes a wave ahead.
      if (Math.abs(by) > 1) water.disturb(by > 0 ? 0.78 : 0.2, Math.max(-1.6, Math.min(1.6, -Math.abs(by) * 0.03)), 9);
      water.step(dt);
      x = Math.max(0, Math.min(travel, -lane.getBoundingClientRect().top));
      // The tide comes in while the opening line leaves.
      const in_ = Math.min(1, x / (w * 0.75));
      level = rest + (h * 0.86 - rest) * (1 - in_) ** 2;
      const shift = `translateX(${-x.toFixed(1)}px)`;
      for (const m of moving) m.style.transform = shift;
      // What there is to read waits at the edge until its whole chapter has gone by.
      texts.forEach((m, i) => {
        const { left, most } = stay[i]!, wait = Math.max(0, Math.min(most, x + w * 0.05 - left));
        m.style.transform = `translate(${(wait - x).toFixed(1)}px,${(level - rest).toFixed(1)}px)`;
      });

      let d = `M0 ${h + 1}`;
      for (let px = 0; px <= w + STEP; px += STEP) d += `L${px} ${height(px, t).toFixed(1)}`;
      path.setAttribute("d", `${d}V${h + 1}Z`);

      floating.forEach((f, i) => {
        const { x: fx, w: fw } = at[i]!, px = fx - x;
        if (px < -fw || px > w + fw) return;
        const reach = Math.min(fw * 0.4, 60);
        const tilt = f.dataset.floats === "person" ? 0 : Math.max(-10, Math.min(10, (height(px + reach, t) - height(px - reach, t)) * (30 / reach)));
        f.style.transform = `translateY(${(height(px, t) - rest).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
      });
    });
    return () => {
      stop();
      ro.disconnect();
      stage.removeEventListener("pointermove", move);
      pool.remove("about");
    };
  }, []);

  return (
    <div ref={ref} className={s.lane}>
      <div className={s.stage} data-stage>
        <div className={s.level} data-line aria-hidden="true" />
        <svg className={s.water} aria-hidden="true"><path fill="var(--lime)" /></svg>
        <div className={s.track}>{children}</div>
      </div>
    </div>
  );
}
