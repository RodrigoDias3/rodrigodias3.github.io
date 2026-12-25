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

/** A copy of a picture that can move freely over the page. */
function loose(art: Element, zIndex: number) {
  const r = art.getBoundingClientRect();
  const copy = art.cloneNode(true) as SVGElement;
  Object.assign(copy.style, { position: "fixed", margin: "0", left: `${r.left}px`, top: `${r.top}px`, zIndex: String(zIndex), pointerEvents: "none" });
  document.body.appendChild(copy);
  return [copy, r] as const;
}

/** Throws a copy of a picture onto the face of the ball. */
export function flyToBall(art: Element) {
  const [copy, r] = loose(art, 21);
  const to = document.querySelector("[data-ball]")!.getBoundingClientRect();
  const x = to.left + to.width / 2 - r.left - r.width / 2, y = to.top + to.height / 2 - r.top - r.height / 2;
  return copy
    .animate([
      { transform: "none" },
      { transform: `translate(${x * 0.35}px, ${Math.min(0, y * 0.2) - 70}px) rotate(-160deg) scale(1.5)`, easing: "ease-in", offset: 0.45 },
      { transform: `translate(${x}px, ${y}px) rotate(-360deg) scale(.8)` },
    ], { duration: 900, easing: "ease-out" })
    .finished.finally(() => copy.remove());
}

/** Drops a copy of a picture into the navigation, with a splash. */
export function dropIntoWater(art: Element, delay = 0) {
  const [drop, r] = loose(art, 19);
  const way = Math.max(40, innerHeight - r.top - 30);
  return drop
    .animate([{ transform: "none" }, { transform: `translateY(${way}px) rotate(50deg)` }], { delay, duration: 260 + Math.sqrt(way) * 17, easing: "cubic-bezier(.5,0,.9,.6)" })
    .finished.finally(() => {
      drop.remove();
      pool.drop?.((r.left + r.width / 2) / innerWidth);
    });
}
