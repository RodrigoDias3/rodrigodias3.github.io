"use client";
import { useEffect, useRef } from "react";
import { pool } from "@/lib/pool";
import { isSeason } from "@/lib/season";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";

type Flake = { x: number; y: number; r: number; fall: number; sway: number };

/** Christmas in the hero: snow falls behind the portrait and melts where it meets the water. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isSeason("christmas") || prefersStill()) return;
    const canvas = ref.current!;
    const stage = canvas.closest<HTMLElement>("[data-hero-stage]")!;
    const portrait = stage.querySelector<HTMLImageElement>("[data-hero-portrait]")!;
    const c = canvas.getContext("2d")!;
    const colour = getComputedStyle(stage).getPropertyValue("--foam");
    let w = 0, h = 0, flakes: Flake[] = [];
    let face = { x: 0, y: 0, w: 0, h: 0 };

    const flake = (y: number): Flake => {
      // Small ones are far away: slower and more of them.
      const near = Math.random() ** 2;
      return { x: Math.random() * w, y, r: 1.3 + near * 3, fall: 30 + near * 50, sway: Math.random() * 6.3 };
    };
    const resize = () => {
      w = stage.clientWidth;
      h = stage.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      const s = stage.getBoundingClientRect(), p = portrait.getBoundingClientRect();
      face = { x: p.left - s.left, y: p.top - s.top, w: p.width, h: p.height };
      flakes = Array.from({ length: Math.min(170, 40 + Math.round(w / 12)) }, () => flake(Math.random() * h * 0.55));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const stop = onTickWhileVisible(stage, (t, dt) => {
      const top = stage.getBoundingClientRect().top;
      c.clearRect(0, 0, w, h);
      c.fillStyle = colour;
      flakes.forEach((f, i) => {
        f.y += f.fall * dt;
        const x = f.x + Math.sin(t * 0.7 + f.sway) * 14;
        const water = (pool.top(x, t) ?? h) - top;
        if (f.y > water) {
          // Only a flake that has just touched the surface makes a ripple.
          if (f.y < water + 6) pool.splash?.(x / w, f.r * 0.1);
          flakes[i] = flake(-10);
          return;
        }
        c.globalAlpha = 0.4 + f.r * 0.13;
        c.beginPath();
        c.arc(x, f.y, f.r, 0, 6.3);
        c.fill();
      });
      // The portrait stands in front of the snow.
      c.globalAlpha = 1;
      c.globalCompositeOperation = "destination-out";
      if (portrait.complete) c.drawImage(portrait, face.x, face.y, face.w, face.h);
      c.globalCompositeOperation = "source-over";
    });
    return () => {
      stop();
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
