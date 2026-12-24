"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { nav } from "@/content/site";
import { asset } from "@/lib/asset";
import { pool } from "@/lib/pool";
import { Surface, swell } from "@/lib/surface";
import { onTick, prefersStill } from "@/lib/ticker";
import s from "./nav.module.css";

/** The ball is drawn at this size and scaled to the water it is on. */
const FULL = 96;
const GRAVITY = 2100;

/**
 * The navigation is the last of the water, kept at the bottom of the screen. A water
 * polo ball floats on it and marks where you are. It can be picked up and thrown, and
 * it finds its way back.
 */
export function Nav() {
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const home = path === "/" || path === "";

  useEffect(() => {
    const el = ref.current!;
    const wave = el.querySelector("path")!;
    const ball = el.querySelector<HTMLElement>("[data-ball]")!;
    const skin = ball.querySelector("img")!;
    const links = [...el.querySelectorAll<HTMLAnchorElement>("[data-to]")];
    const water = new Surface(100);
    const still = prefersStill();
    let stops: { at: number; x: number }[] = [];
    let current = -1;

    const measure = () => {
      if (!home) return;
      const end = document.documentElement.scrollHeight - innerHeight;
      stops = [{ at: 0, x: -1 }];
      links.forEach((a) => {
        const section = document.getElementById(a.dataset.to!);
        if (!section) return;
        const r = a.getBoundingClientRect();
        stops.push({ at: Math.min(section.getBoundingClientRect().top + scrollY - innerHeight * 0.35, end), x: r.left + r.width / 2 });
      });
    };

    /** Where the ball belongs across the screen for the current scroll position. */
    const across = () => {
      const w = innerWidth;
      if (!home) return 24 + (w - 48) * Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
      const heroX = pool.heroBallX * w;
      const y = scrollY;
      for (let i = stops.length - 1; i >= 0; i--) {
        const a = stops[i]!, b = stops[i + 1];
        if (y < a.at) continue;
        const ax = a.x < 0 ? heroX : a.x;
        if (!b) return ax;
        const f = (y - a.at) / Math.max(1, b.at - a.at);
        const k = i === 0 ? f * f * (3 - 2 * f) : f;
        return ax + (b.x - ax) * k;
      }
      return heroX;
    };

    // The ball: at home it swims to its place, held it follows the hand, loose it flies.
    let x = -1, y = -60, vx = 0, vy = 0, r = 20, turn = 0, last = scrollY;
    let mode: "home" | "held" | "loose" = "home", wet = false, wetFor = 0, scored = false;
    let trail: { x: number; y: number; t: number }[] = [];
    const floor = () => innerHeight - el.offsetHeight;
    const strip = (px: number, t: number) => swell(px, t, 4) + water.at(px / innerWidth) * 0.6;

    /** The water under a point, whichever section it belongs to. */
    const under = (px: number, t: number) => {
      const own = floor() + strip(px, t), open = pool.top(px, t);
      return open && open.y < own ? { ...open.water, y: open.y } : { y: own, steer: undefined, ball: 20, splash: (at: number, force: number) => water.disturb(at, force, 4) };
    };

    const fly = (dt: number) => {
      const w = innerWidth, box = pool.game?.box();
      const px = x, py = y;
      vy += GRAVITY * dt;
      x += vx * dt;
      y += vy * dt;
      if (x < r || x > w - r) { x = Math.max(r, Math.min(w - r, x)); vx *= -0.6; }
      if (y < r) { y = r; vy = Math.abs(vy) * 0.5; }
      if (!box) return;
      if (scored) {
        // The net holds it.
        if (x > box.back - r) { x = box.back - r; vx *= -0.15; }
        if (x < box.mouth + r * 0.4) { x = box.mouth + r * 0.4; vx = Math.abs(vx) * 0.2; }
        if (y < box.top + r) { y = box.top + r; vy = Math.abs(vy) * 0.2; }
      } else if (px < box.mouth && x >= box.mouth) {
        if (Math.abs(y - box.top) < r * 0.75) { vx *= -0.55; x = box.mouth - 1; pool.game!.onShot("bar"); }
        else if (y > box.top) { scored = true; vx *= 0.3; vy *= 0.5; pool.game!.onShot("goal"); }
        else pool.game!.onShot("over");
      } else if (x > box.mouth && x < box.back && py <= box.top - r && y > box.top - r) {
        y = box.top - r;
        vy *= -0.45;
      } else if (px > box.back && x <= box.back && y > box.top) { x = box.back + 1; vx *= -0.4; }
    };

    const draw = (t: number, dt: number) => {
      const w = innerWidth;
      let d = "M0 90";
      for (let px = 0; px <= w + 16; px += 16) d += `L${px} ${(20 + strip(px, t)).toFixed(1)}`;
      wave.setAttribute("d", `${d}V90Z`);

      let goal = pool.game?.box() ? pool.game.spot() : across();
      if (x === -1) x = goal;
      const here = under(x, t);
      const free = here.steer?.(goal, r) ?? goal;
      if (free < goal) {
        goal = free;
        // Pushed along by whoever comes swimming.
        if (mode === "home" && x > free) x += (free - x) * Math.min(1, dt * 22);
      }
      const rest = here.y - r * 0.42;
      if (still) {
        x = goal;
        r = here.ball;
        y = here.y - r * 0.42;
      } else if (dt > 0) {
        r += (here.ball - r) * Math.min(1, dt * 5);
        const steps = Math.ceil(dt * 240), h = dt / steps, from = x;
        for (let i = 0; i < steps && mode !== "held"; i++) {
          const deep = y - rest;
          if (deep > 0 && !wet && vy > 0) {
            wet = true;
            here.splash?.(x / w, Math.min(8, vy * 0.007));
            vy *= 0.35;
          }
          if (deep < -r * 1.2) wet = false;
          if (mode === "home") {
            vx = (vx + (goal - x) * 30 * h) * Math.exp(-10 * h);
            x += vx * h;
          }
          if (wet) {
            vy = (vy - deep * 190 * h) * Math.exp(-7 * h);
            if (mode === "loose") vx *= Math.exp(-2.6 * h);
          }
          if (mode === "loose") {
            if (wet) vy -= GRAVITY * h;
            fly(h);
          } else {
            if (!wet) vy += GRAVITY * h;
            y += vy * h;
          }
          // Water that rises with the page carries the ball along.
          if (y > rest + r * 2.4) y = rest + r * 2.4;
        }
        wetFor = wet ? wetFor + dt : 0;
        if (mode === "loose" && wetFor > (scored ? 2 : 0.9)) { mode = "home"; scored = false; }
        turn += ((x - from) / r) * 57 * (wet ? 0.35 : 0.8) + Math.sin(t * 1.4) * 0.1;
      }
      // The water is opaque: whatever is under the surface is not drawn.
      const sunk = Math.max(0, Math.min(1, (y + r - here.y) / (2 * r)));
      ball.style.transform = `translate(${(x - FULL / 2).toFixed(1)}px,${(y - FULL / 2).toFixed(1)}px) scale(${((2 * r) / FULL).toFixed(3)})`;
      ball.style.clipPath = mode === "held" ? "none" : `inset(-2px -2px ${(sunk * 100).toFixed(1)}% -2px)`;
      skin.style.transform = `rotate(${turn.toFixed(1)}deg)`;

      let now = -1;
      if (home) for (let i = 1; i < stops.length; i++) if (scrollY + 2 >= stops[i]!.at) now = i - 1;
      if (now !== current) {
        links.forEach((a, i) => (i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
        current = now;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    addEventListener("resize", measure);
    let stop = () => {};
    let onScroll: (() => void) | undefined;
    if (still) {
      onScroll = () => draw(2, 0);
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      document.fonts.ready.then(() => requestAnimationFrame(onScroll!));
    } else {
      stop = onTick((t, dt) => {
        const by = scrollY - last;
        last = scrollY;
        if (Math.abs(by) > 1) water.disturb(x / innerWidth, Math.max(-1.5, Math.min(1.5, by * 0.03)), 3);
        water.step(dt);
        draw(t, dt);
      });
    }
    const move = (e: PointerEvent) => {
      if (mode === "held") {
        x = e.clientX;
        y = e.clientY;
        trail.push({ x, y, t: e.timeStamp });
        trail = trail.filter((p) => e.timeStamp - p.t < 90);
      } else if (e.clientY > floor() - 20) water.disturb(e.clientX / innerWidth, Math.max(-1, Math.min(1, e.movementY * 0.15)), 2);
    };
    const grab = (e: PointerEvent) => {
      e.preventDefault();
      ball.setPointerCapture(e.pointerId);
      mode = "held";
      wet = scored = false;
      trail = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
      ball.dataset.held = "";
    };
    const release = (e: PointerEvent) => {
      if (mode !== "held") return;
      delete ball.dataset.held;
      mode = "loose";
      pool.game?.onShot();
      const a = trail[0]!, time = Math.max(16, e.timeStamp - a.t) / 1000;
      const cap = (v: number) => Math.max(-2600, Math.min(2600, v * 1.25));
      vx = cap((e.clientX - a.x) / time);
      vy = cap((e.clientY - a.y) / time);
      // A tap makes it hop.
      if (Math.hypot(vx, vy) < 30) vy = -650;
    };
    if (!still) {
      addEventListener("pointermove", move, { passive: true });
      ball.addEventListener("pointerdown", grab);
      ball.addEventListener("pointerup", release);
      ball.addEventListener("pointercancel", release);
      pool.shoot = () => {
        const box = pool.game?.box();
        if (!box || mode === "held") return;
        const time = 0.78, tx = box.mouth + r * 1.2, ty = box.top + r * 2.1;
        y = Math.min(y, under(x, performance.now() / 1000).y - r);
        mode = "loose";
        wet = scored = false;
        pool.game!.onShot();
        vx = (tx - x) / time;
        vy = (ty - y) / time - (GRAVITY * time) / 2;
      };
    }
    ball.style.visibility = "visible";
    return () => {
      stop();
      ro.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("pointermove", move);
      ball.removeEventListener("pointerdown", grab);
      ball.removeEventListener("pointerup", release);
      ball.removeEventListener("pointercancel", release);
      pool.shoot = undefined;
      if (onScroll) {
        removeEventListener("scroll", onScroll);
        removeEventListener("resize", onScroll);
      }
    };
  }, [home]);

  return (
    <nav ref={ref} className={s.nav} aria-label="Main">
      <svg className={s.wave} aria-hidden="true"><path d="M0 20H4000V90H0Z" /></svg>
      <ul>
        {nav.map((n) => (
          <li key={n.id}>
            {home ? <a href={`#${n.id}`} data-to={n.id}>{n.label}</a> : <Link href={`/#${n.id}`}>{n.label}</Link>}
          </li>
        ))}
      </ul>
      <span className={s.ball} data-ball="" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- one small file, always on screen */}
        <img src={asset("/img/ball-224.webp")} width={FULL} height={FULL} alt="" draggable={false} />
      </span>
    </nav>
  );
}
