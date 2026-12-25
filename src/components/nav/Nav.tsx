"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { BunnyEars } from "@/components/season/BunnyEars";
import { Costume } from "@/components/season/Costume";
import { PartyHat } from "@/components/season/PartyHat";
import { SantaHat } from "@/components/season/SantaHat";
import { nav } from "@/content/site";
import { asset } from "@/lib/asset";
import { pool } from "@/lib/pool";
import { Surface, swell } from "@/lib/surface";
import { onTick, prefersStill } from "@/lib/ticker";
import s from "./nav.module.css";

const R = 18;

/**
 * The navigation is the last of the water, kept at the bottom of the screen. A water
 * polo ball floats on it and marks where you are.
 */
export function Nav() {
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const home = path === "/" || path === "";

  useEffect(() => {
    const el = ref.current!;
    const wave = el.querySelector("path")!;
    const ball = el.querySelector<HTMLElement>("[data-ball]")!;
    const hat = el.querySelector<HTMLElement>("[data-hat]")!;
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

    pool.drop = (at) => water.disturb(at, 8, 5);

    let x = -1, y = -60, vx = 0, vy = 0, turn = 0, afloat = false, last = scrollY;
    const floor = () => innerHeight - el.offsetHeight;

    const draw = (t: number, dt: number) => {
      const w = innerWidth, top = floor();
      const strip = (px: number) => swell(px, t, 4) + water.at(px / w) * 0.6;
      let d = "M0 90";
      for (let px = 0; px <= w + 16; px += 16) d += `L${px} ${(20 + strip(px)).toFixed(1)}`;
      wave.setAttribute("d", `${d}V90Z`);

      const goal = across();
      if (x < 0) x = goal;
      const surface = Math.min(top + strip(x), pool.top(x, t) ?? Infinity);
      const rest = surface - R * 0.45;
      if (still) {
        x = goal;
        y = rest;
      } else {
        vx = (vx + (goal - x) * 46 * dt) * Math.exp(-9 * dt);
        x += vx * dt * 6;
        if (!afloat) {
          vy += 2400 * dt;
          y += vy * dt;
          if (y > rest) {
            afloat = true;
            pool.splash?.(x / w, 7);
            water.disturb(x / w, 5, 4);
            vy *= 0.25;
          }
        } else {
          vy = (vy + (rest - y) * 190 * dt) * Math.exp(-7 * dt);
          y += vy * dt;
          if (Math.abs(rest - y) > 70) y = rest - Math.sign(rest - y) * 70;
        }
        turn += vx * dt * 6 * 2.4 + Math.sin(t * 1.4) * 0.12;
      }
      pool.ballX = x;
      ball.style.transform = `translate(${(x - R).toFixed(1)}px,${(y - R).toFixed(1)}px) rotate(${turn.toFixed(1)}deg)`;
      // The ball rolls under the hat, which only leans back a little.
      hat.style.transform = `translate(${(x - R).toFixed(1)}px,${(y - R).toFixed(1)}px) rotate(${(-8 - Math.max(-14, Math.min(14, vx * 0.12))).toFixed(1)}deg)`;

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
      if (e.clientY > floor() - 20) water.disturb(e.clientX / innerWidth, Math.max(-1, Math.min(1, e.movementY * 0.15)), 2);
    };
    if (!still) addEventListener("pointermove", move, { passive: true });
    ball.style.visibility = hat.style.visibility = "visible";
    return () => {
      pool.drop = undefined;
      stop();
      ro.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("pointermove", move);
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
        <img src={asset("/img/ball-224.webp")} width={2 * R} height={2 * R} alt="" />
      </span>
      <span className={s.hat} data-hat="" aria-hidden="true">
        <span data-only="christmas"><SantaHat /></span>
        <span data-only="newyear"><PartyHat /></span>
        <span data-only="carnival"><Costume /></span>
        <span data-only="easter"><BunnyEars /></span>
      </span>
    </nav>
  );
}
