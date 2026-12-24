import { pool } from "@/lib/pool";
import { onTick, prefersStill } from "@/lib/ticker";
import { makeLedge, type Ledge } from "./ledge";

type Flake = { x: number; y: number; r: number; fall: number; sway: number };
type Powder = { x: number; y: number; vx: number; vy: number; r: number; life: number };

const MELT = 26;

/**
 * Snow for the whole site. It falls behind the cut-out photographs, stops on pictures
 * (never in front of them), melts in the water, and settles on everything marked
 * data-snow, on big headings and on the name. Brush it with the pointer and it falls off.
 */
export function startSnow() {
  const still = prefersStill();
  const sky = document.createElement("canvas");
  sky.setAttribute("aria-hidden", "true");
  sky.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:6;pointer-events:none";
  document.body.appendChild(sky);
  const c = sky.getContext("2d")!;

  let w = 0, h = 0, flakes: Flake[] = [], powder: Powder[] = [];
  let off = document.documentElement.dataset.snow === "off";
  const flake = (y: number): Flake => {
    const near = Math.random() ** 2;
    return { x: Math.random() * w, y, r: 1.2 + near * 2.8, fall: 32 + near * 52, sway: Math.random() * 6.3 };
  };
  const resize = () => {
    w = document.documentElement.clientWidth;
    h = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    sky.width = Math.round(w * ratio);
    sky.height = Math.round(h * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    flakes = still ? [] : Array.from({ length: Math.min(200, Math.round(45 + (w * h) / 11000)) }, () => flake(Math.random() * h));
  };
  resize();

  // Ledges
  const ledges = new Map<Element, Ledge>();
  const io = new IntersectionObserver((seen) => {
    for (const e of seen) {
      const l = ledges.get(e.target);
      if (!l) continue;
      l.visible = e.isIntersecting;
      if (l.visible) l.measure();
    }
  }, { rootMargin: "120px 0px" });
  const ro = new ResizeObserver((all) => all.forEach((e) => ledges.get(e.target)?.measure()));
  const add = (el: Element, text: boolean) => {
    if (ledges.has(el)) return;
    ledges.set(el, makeLedge(el, text));
    io.observe(el);
    ro.observe(el);
  };
  const timers: number[] = [];
  document.querySelectorAll("[data-snow]").forEach((el) => add(el, false));
  const words = (el: Element) => el.querySelectorAll(".line > span").forEach((s) => add(s, true));
  // A heading takes snow once its words have risen into place.
  const risen = new MutationObserver((all) => all.forEach((m) => timers.push(window.setTimeout(words, 1700, m.target))));
  document.querySelectorAll("[data-lines]").forEach((el) => {
    if (still || el.hasAttribute("data-in")) timers.push(window.setTimeout(words, still ? 0 : 1700, el));
    else risen.observe(el, { attributeFilter: ["data-in"] });
  });
  const name = document.querySelector("[data-hero-name]");
  void document.fonts.ready.then(() => ledges.size && name?.querySelectorAll("span").forEach((s) => add(s, true)));

  // Cut-outs stand in front of the snow, and coloured water melts it.
  const cutouts = [...document.querySelectorAll<HTMLImageElement>("[data-cutout]")];
  /** No snow falls over light sections, where it would eat into the letters, or over the demos. */
  const dry = [...document.querySelectorAll("[data-dry], .on-light, [data-foam]")];
  const waters = [...document.querySelectorAll("[data-lime]")].map((e) => e.parentElement!);

  const burst = (gone: ReturnType<Ledge["brush"]>, vx: number, vy: number) => {
    if (still) return;
    for (const g of gone) {
      if (powder.length > 320 || Math.random() > 0.25 + g.depth * 0.03) continue;
      powder.push({ x: g.x, y: g.y + Math.random() * g.depth, vx: vx * (0.3 + Math.random() * 0.5) + (Math.random() - 0.5) * 60, vy: Math.min(0, vy * 0.4) - Math.random() * 70, r: 1 + Math.random() * 2.4, life: 1.3 });
    }
  };

  let px = 0, py = 0, pt = 0;
  const move = (e: PointerEvent) => {
    const dt = Math.max(0.008, (e.timeStamp - pt) / 1000);
    const fast = dt < 0.2 && e.type === "pointermove";
    const vx = fast ? Math.max(-420, Math.min(420, (e.clientX - px) / dt)) : 0, vy = fast ? Math.max(-300, Math.min(300, (e.clientY - py) / dt)) : 0;
    px = e.clientX; py = e.clientY; pt = e.timeStamp;
    for (const l of ledges.values()) if (l.visible) burst(l.brush(e.clientX, e.clientY, e.pointerType === "mouse" ? 22 : 34), vx, vy);
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", move, { passive: true });
  addEventListener("resize", resize);

  let paint = 0, slide = 6, last = scrollY, slow = 0;
  let solids: DOMRect[] = [], melts: DOMRect[] = [];
  const settle = (t: number, dt: number) => {
    const hero = (x: number) => pool.top(x, t) ?? Infinity;
    for (const l of ledges.values()) if (l.visible) l.draw(still ? 90 : t, dt, l.el.parentElement === name ? hero : undefined);
  };

  const stop = still
    ? () => clearInterval(timer)
    : onTick((t, dt) => {
        off = document.documentElement.dataset.snow === "off";
        paint += dt;
        if (paint > 0.09) { settle(t, off ? 0 : paint); paint = 0; }

        solids = [];
        for (const l of ledges.values()) if (l.visible && l.solid) solids.push(l.el.getBoundingClientRect());
        for (const e of dry) { const r = e.getBoundingClientRect(); if (r.top < h && r.bottom > 0) solids.push(r); }
        melts = waters.map((e) => e.getBoundingClientRect()).filter((r) => r.top < h && r.bottom > 0);

        // Now and then a piece slides off by itself.
        slide -= dt;
        if (slide < 0 && !off) {
          slide = 5 + Math.random() * 6;
          const one = [...ledges.values()].filter((l) => l.visible && l.solid);
          const l = one[Math.floor(Math.random() * one.length)], r = l?.el.getBoundingClientRect();
          if (l && r && t > 25) burst(l.brush(r.left + Math.random() * r.width, r.top, 16 + Math.random() * 14), 0, 60);
        }

        const by = scrollY - last;
        last = scrollY;
        c.clearRect(0, 0, w, h);
        c.fillStyle = "#fff";
        // Fainter once there is text to read.
        const strength = Math.max(0.6, 1 - (Math.max(0, scrollY - h) / h) * 0.8);
        const wet = (x: number, y: number) => y > (pool.top(x, t) ?? h - MELT) || melts.some((r) => y > r.top - 20 && y < r.bottom);
        if (!off) flakes.forEach((f, i) => {
          f.y += f.fall * dt - by * (0.45 + f.r * 0.14);
          if (by > 0 && f.y < -24) f.y += h;
          const x = f.x + Math.sin(t * 0.7 + f.sway) * 14;
          if (f.y > h) return void (flakes[i] = flake(-8 - Math.random() * h * 0.5));
          if (f.y > 0 && wet(x, f.y)) {
            const top = pool.top(x, t);
            if (top !== null && Math.abs(f.y - top) < 5 && scrollY < h) pool.splash?.(x / w, f.r * 0.1);
            // Coloured bands are crossed unseen, so that snow goes on below them.
            if (top !== null && f.y > top) flakes[i] = flake(-8 - Math.random() * h * 0.5);
            return;
          }
          if (solids.some((r) => x > r.left && x < r.right && f.y > r.top && f.y < r.bottom)) return;
          c.globalAlpha = (0.4 + f.r * 0.13) * strength;
          c.beginPath();
          c.arc(x, f.y, f.r, 0, 6.3);
          c.fill();
        });

        // Cut the snow out where somebody stands in front of it.
        c.globalAlpha = 1;
        c.globalCompositeOperation = "destination-out";
        for (const img of cutouts) {
          const r = img.getBoundingClientRect();
          if (r.top < h && r.bottom > 0 && img.complete && img.naturalWidth) c.drawImage(img, r.left, r.top, r.width, r.height);
        }
        c.globalCompositeOperation = "source-over";

        powder = powder.filter((p) => (p.life -= dt) > 0);
        for (const p of powder) {
          p.vy += 520 * dt;
          p.vx *= Math.exp(-1.6 * dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt - by;
          c.globalAlpha = Math.min(1, p.life * 1.6);
          c.beginPath();
          c.arc(p.x, p.y, p.r, 0, 6.3);
          c.fill();
        }

        // Slow device: fewer flakes.
        slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 40 && flakes.length > 40) { flakes.length = Math.round(flakes.length * 0.6); slow = 0; }
      });
  const timer = still ? window.setInterval(() => settle(2, 0.5), 400) : 0;

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    risen.disconnect();
    timers.forEach(clearTimeout);
    removeEventListener("pointermove", move);
    removeEventListener("pointerdown", move);
    removeEventListener("resize", resize);
    ledges.forEach((l) => l.remove());
    ledges.clear();
    sky.remove();
  };
}
