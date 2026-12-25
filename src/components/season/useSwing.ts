import { useEffect, type RefObject } from "react";
import type { Season } from "@/content/seasons";
import { pool } from "@/lib/pool";
import { isSeason } from "@/lib/season";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";

/** Lets something hang from its top and swing with scrolling and the pointer. */
export function useSwing(ref: RefObject<HTMLElement | null>, season: Season) {
  useEffect(() => {
    const el = ref.current!;
    if (!isSeason(season) || prefersStill()) return;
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
  }, [ref, season]);
}

/** Drops a copy of a picture into the navigation, with a splash. */
export function dropIntoWater(art: Element, delay = 0) {
  const r = art.getBoundingClientRect();
  const drop = art.cloneNode(true) as SVGElement;
  Object.assign(drop.style, { position: "fixed", margin: "0", left: `${r.left}px`, top: `${r.top}px`, zIndex: "19", pointerEvents: "none" });
  document.body.appendChild(drop);
  const way = Math.max(40, innerHeight - r.top - 30);
  return drop
    .animate([{ transform: "none" }, { transform: `translateY(${way}px) rotate(50deg)` }], { delay, duration: 260 + Math.sqrt(way) * 17, easing: "cubic-bezier(.5,0,.9,.6)" })
    .finished.finally(() => {
      drop.remove();
      pool.drop?.((r.left + r.width / 2) / innerWidth);
    });
}
