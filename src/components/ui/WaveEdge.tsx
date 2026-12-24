"use client";
import { useEffect, useRef } from "react";
import { pool } from "@/lib/pool";
import { Surface, swell } from "@/lib/surface";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";

const HEIGHT = 56;
const STEP = 14;

/** The top edge of a coloured section: a waterline that reacts to scrolling and the pointer. */
export function WaveEdge({ color, floats }: { color: string; floats?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current!;
    const path = svg.querySelector("path")!;
    const water = new Surface(90);
    let last = scrollY;
    const height = (x: number, t: number) => HEIGHT * 0.5 + swell(x, t, 9) + water.at(x / innerWidth) * 0.7;
    const draw = (t: number) => {
      const w = svg.clientWidth;
      let d = `M0 ${HEIGHT + 1}`;
      for (let x = 0; x <= w + STEP; x += STEP) d += `L${x} ${height(x, t).toFixed(1)}`;
      path.setAttribute("d", `${d}L${w + STEP} ${HEIGHT + 1}Z`);
    };
    draw(2);
    if (floats)
      pool.set(floats, {
        ball: innerWidth < 800 ? 26 : 34,
        splash: (x, force) => water.disturb(x, force, 5),
        level: (x, t) => {
          const y = svg.getBoundingClientRect().top + height(x, prefersStill() ? 2 : t);
          return y > 44 && y < innerHeight ? y : null;
        },
      });
    const release = () => floats && pool.remove(floats);
    if (prefersStill()) return () => void release();

    const move = (e: PointerEvent) => {
      const y = e.clientY - svg.getBoundingClientRect().top;
      if (y > -30 && y < HEIGHT + 30) water.disturb(e.clientX / innerWidth, Math.max(-2, Math.min(2, e.movementY * 0.12)), 4);
    };
    addEventListener("pointermove", move, { passive: true });
    const stop = onTickWhileVisible(svg, (t, dt) => {
      const by = scrollY - last;
      last = scrollY;
      if (Math.abs(by) > 1) water.disturb(Math.random(), Math.max(-2, Math.min(2, by * 0.04)), 6);
      water.step(dt);
      draw(t);
    });
    return () => {
      removeEventListener("pointermove", move);
      stop();
      release();
    };
  }, [floats]);

  return (
    <svg ref={ref} aria-hidden="true" height={HEIGHT} style={{ position: "absolute", left: 0, bottom: "calc(100% - 1px)", width: "100%", overflow: "visible", pointerEvents: "none" }}>
      <path d={`M0 ${HEIGHT / 2}H4000V${HEIGHT + 1}H0Z`} fill={color} />
    </svg>
  );
}
