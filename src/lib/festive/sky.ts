import { pool } from "@/lib/pool";
import { onTick, prefersStill } from "@/lib/ticker";
import type { Season } from "@/content/seasons";
import { colours, dark, makeFireworks } from "./fireworks";
import { newYear } from "./found";
import { confetti, makeLedge, type Ledge } from "./ledge";
import { makeButterflies } from "./butterflies";
import { drawPlant, kinds, petals, type Plant } from "./garden";
import { makeStreamers } from "./streamers";

type Flake = { x: number; y: number; r: number; fall: number; sway: number; kind: number };
type Powder = { x: number; y: number; vx: number; vy: number; r: number; life: number; kind: number };

const MELT = 26;

/**
 * What falls on the whole site: snow at Christmas, confetti and
 * fireworks at New Year, confetti and paper streamers at Carnival, and petals at Easter,
 * when flowers grow where the others settle.
 * It falls behind the cut-out photographs, stops on pictures (never in front of them),
 * ends in the water, and settles on everything marked data-snow, on big headings and on
 * the name. Brush it with the pointer and it falls off.
 */
export function startSky(season: Season) {
  const spring = season === "easter";
  const paper = season === "newyear" || season === "carnival" ? season : undefined;
  const light = paper !== undefined || spring;
  const still = prefersStill();
  const sky = document.createElement("canvas");
  sky.setAttribute("aria-hidden", "true");
  sky.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100lvh;z-index:6;pointer-events:none";
  document.body.appendChild(sky);
  const c = sky.getContext("2d")!;

  const touch = matchMedia("(pointer: coarse)").matches;
  let w = 0, h = 0, flakes: Flake[] = [], powder: Powder[] = [];
  let off = document.documentElement.dataset.falling === "off";
  const flake = (y: number): Flake => {
    const near = Math.random() ** 2;
    const size = light ? 2.8 + near * 2.4 : 1.2 + near * 2.8;
    return { x: Math.random() * w, y, r: size, fall: 32 + near * 52, sway: Math.random() * 6.3, kind: Math.floor(Math.random() * 1000) };
  };
  const resize = () => {
    // On a phone the toolbar slides away while scrolling. That is not a new screen size.
    if (touch && w === document.documentElement.clientWidth && innerHeight <= h) return;
    w = document.documentElement.clientWidth;
    h = Math.max(innerHeight, sky.clientHeight);
    const ratio = touch ? 1.25 : Math.min(devicePixelRatio || 1, 1.5);
    sky.width = Math.round(w * ratio);
    sky.height = Math.round(h * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    flakes = still ? [] : Array.from({ length: Math.min(200, Math.round((45 + (w * h) / 11000) * (spring ? 0.4 : paper ? 0.6 : 1))) }, () => flake(Math.random() * h));
  };
  resize();

  // Everything that falls is drawn once and then stamped.
  const stamp = (paint: (c: CanvasRenderingContext2D) => void) => {
    const k = document.createElement("canvas");
    k.width = k.height = 24;
    const ink = k.getContext("2d")!;
    ink.translate(12, 12);
    paint(ink);
    return k;
  };
  const round = (colour: string) => stamp((k) => { k.fillStyle = colour; k.arc(0, 0, 11, 0, 6.3); k.fill(); });
  const stamps = season === "christmas" ? [round("#fff")]
    : spring ? petals.flatMap((colour) => [0.4, 1.5, 2.6].map((turn) => stamp((k) => { k.rotate(turn); k.fillStyle = colour; k.moveTo(0, 11); k.quadraticCurveTo(-11, 0, -5, -9); k.quadraticCurveTo(-1, -11, 0, -6); k.quadraticCurveTo(1, -11, 5, -9); k.quadraticCurveTo(11, 0, 0, 11); k.fill(); })))
    : season === "carnival" ? confetti.carnival.map(round)
    : confetti.newyear.flatMap((colour) => [0.2, 0.9, 1.7, 2.5].map((turn) => stamp((k) => { k.rotate(turn); k.fillStyle = colour; k.fillRect(-10, -5.5, 20, 11); })));
  const glows = colours.map((colour) => stamp((k) => {
    const g = k.createRadialGradient(0, 0, 0, 0, 0, 12);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.3, colour);
    g.addColorStop(0.5, `${colour}66`);
    g.addColorStop(1, `${colour}00`);
    k.fillStyle = g;
    k.fillRect(-12, -12, 24, 24);
  })).concat(dark.map((colour) => stamp((k) => { k.fillStyle = colour; k.arc(0, 0, 5, 0, 6.3); k.fill(); })));
  const drawn: number[] = [];
  /** Confetti also tumbles, which shows as getting flatter and rounder again. */
  const dot = (x: number, y: number, r: number, kind: number, t: number) => {
    const flat = light ? 0.25 + 0.75 * Math.abs(Math.sin(t * 3 + kind)) : 1;
    c.drawImage(stamps[kind % stamps.length]!, x - r, y - r * flat, r * 2, r * 2 * flat);
    drawn.push(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4);
  };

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
    ledges.set(el, makeLedge(el, text, spring ? "flowers" : paper));
    io.observe(el);
    ro.observe(el);
  };
  const timers: number[] = [];
  document.querySelectorAll("[data-snow]").forEach((el) => add(el, false));
  const words = (el: Element) => el.querySelectorAll(".line > span").forEach((s) => add(s, true));
  // A heading takes snow once its words have risen into place.
  const risen = new MutationObserver((all) => {
    for (const m of all) timers.push(window.setTimeout(words, 1700, m.target));
    // A section is also greeted with a rocket at New Year, a streamer at Carnival and a gust of petals at Easter.
    if (off) return;
    streamers?.launch(w + 10, innerHeight * 0.3, -w * (0.35 + Math.random() * 0.3) - 260, -260);
    if (spring) gust(w, innerHeight * 0.35, -1, 16);
    fireworks?.launch(w * (0.62 + Math.random() * 0.3), innerHeight * (0.16 + Math.random() * 0.14), innerHeight - MELT);
  });
  document.querySelectorAll("[data-lines]").forEach((el) => {
    if (still || el.hasAttribute("data-in")) timers.push(window.setTimeout(words, still ? 0 : 1700, el));
    else risen.observe(el, { attributeFilter: ["data-in"] });
  });
  const name = document.querySelector("[data-hero-name]");
  void document.fonts.ready.then(() => ledges.size && name?.querySelectorAll("span").forEach((s) => add(s, true)));

  // Lights only glow while they are on the screen.
  const near = new IntersectionObserver((seen) => seen.forEach((e) => e.target.toggleAttribute("data-near", e.isIntersecting)));
  document.querySelectorAll("[data-twinkle]").forEach((e) => near.observe(e));

  // Cut-outs stand in front of the snow, and coloured water melts it.
  const cutouts = [...document.querySelectorAll<HTMLImageElement>("[data-cutout]")];
  /** No snow falls over light sections, where it would eat into the letters, or over the demos. */
  const dry = [...document.querySelectorAll("[data-dry], .on-light, [data-foam]")];
  const waters = [...document.querySelectorAll("[data-lime]")].map((e) => e.parentElement!);

  const burst = (gone: ReturnType<Ledge["brush"]>, vx: number, vy: number) => {
    if (still) return;
    for (const g of gone) {
      if (powder.length > 320 || Math.random() > 0.25 + g.depth * 0.03) continue;
      powder.push({ x: g.x, y: g.y + Math.random() * g.depth, vx: vx * (0.3 + Math.random() * 0.5) + (Math.random() - 0.5) * 60, vy: Math.min(0, vy * 0.4) - Math.random() * 70, r: (light ? 2.4 : 1) + Math.random() * 2.4, life: spring ? 2.6 : 1.3, kind: Math.floor(Math.random() * 1000) });
    }
  };

  let px = 0, py = 0, pt = 0;
  const move = (e: PointerEvent) => {
    const dt = Math.max(0.008, (e.timeStamp - pt) / 1000);
    const fast = dt < 0.2 && e.type === "pointermove";
    const vx = fast ? Math.max(-420, Math.min(420, (e.clientX - px) / dt)) : 0, vy = fast ? Math.max(-300, Math.min(300, (e.clientY - py) / dt)) : 0;
    px = e.clientX; py = e.clientY; pt = e.timeStamp;
    for (const l of ledges.values()) if (l.visible) burst(l.brush(e.clientX, e.clientY, e.pointerType === "mouse" ? 22 : 34, vx), vx, vy);
    butterflies?.scare(e.clientX, e.clientY);
    if (fast) streamers?.push(e.clientX, e.clientY, vx, vy);
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", move, { passive: true });
  addEventListener("resize", resize);

  let paint = 0, slide = 6, last = scrollY, slow = 0;

  // Reading positions makes the browser stop and lay the page out, so that is done a few
  // times a second, in page coordinates, and scrolling is added afterwards.
  type Box = { left: number; right: number; top: number; bottom: number };
  let solids: Box[] = [], pictures: Box[] = [], melts: Box[] = [], stands: { shape: Shape; hero: boolean; left: number; top: number; w: number; h: number }[] = [];
  /** Which parts of a cut-out are solid, at a quarter of its size. */
  type Shape = { w: number; h: number; solid: Uint8Array };
  const shapes = new Map<HTMLImageElement, Shape>();
  const box = (e: Element): Box | undefined => {
    const r = e.getBoundingClientRect();
    return r.bottom < -h || r.top > h * 2 ? undefined : { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY };
  };
  const look = () => {
    pictures = [...ledges.values()].filter((l) => l.solid && l.visible).map((l) => box(l.el)).filter((b) => b !== undefined);
    solids = [...pictures, ...dry.map(box).filter((b) => b !== undefined)];
    melts = waters.map(box).filter((b) => b !== undefined);
    stands = [];
    for (const img of cutouts) {
      const r = img.getBoundingClientRect();
      if (r.bottom < -h || r.top > h * 2 || !img.complete || !img.naturalWidth) continue;
      const hero = img.hasAttribute("data-hero-portrait");
      stands.push({ shape: shape(img), hero, left: r.left, top: r.top - (hero ? pool.heroTop : -scrollY), w: r.width, h: r.height });
    }
  };
  const shape = (img: HTMLImageElement) => {
    let known = shapes.get(img);
    if (known) return known;
    const k = document.createElement("canvas");
    k.width = 200;
    k.height = Math.round((200 * img.naturalHeight) / img.naturalWidth) || 200;
    const g = k.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, k.width, k.height);
    const { data } = g.getImageData(0, 0, k.width, k.height);
    known = { w: k.width, h: k.height, solid: Uint8Array.from({ length: k.width * k.height }, (_, i) => (data[i * 4 + 3]! > 90 ? 1 : 0)) };
    shapes.set(img, known);
    return known;
  };
  /** True where somebody stands in front of the snow. */
  const behind = (x: number, y: number) =>
    stands.some((p) => {
      const u = (x - p.left) / p.w, v = (y - p.top - (p.hero ? pool.heroTop : -scrollY)) / p.h;
      return u >= 0 && u < 1 && v >= 0 && v < 1 && p.shape.solid[Math.floor(v * p.shape.h) * p.shape.w + Math.floor(u * p.shape.w)] === 1;
    });
  /** The waterline across the screen, read once per frame. */
  const line = new Float32Array(41);
  let dryLand = true;
  const readLine = (t: number) => {
    dryLand = pool.top(0, t) === null;
    if (!dryLand) for (let i = 0; i < line.length; i++) line[i] = pool.top((i / (line.length - 1)) * w, t) ?? Infinity;
  };
  const waterAt = (x: number) => {
    if (dryLand) return Infinity;
    const p = Math.max(0, Math.min(0.9999, x / w)) * (line.length - 1), i = Math.floor(p);
    return line[i]! + (line[i + 1]! - line[i]!) * (p - i);
  };
  const wet = (x: number, y: number) => y > Math.min(waterAt(x), innerHeight - MELT) || melts.some((r) => y + scrollY > r.top - 20 && y + scrollY < r.bottom);
  const covered = (x: number, y: number) => solids.some((r) => x > r.left && x < r.right && y + scrollY > r.top && y + scrollY < r.bottom) || behind(x, y);

  const fireworks = season === "newyear" && !still ? makeFireworks({
    size: () => ({ w, touch }),
    glow(x, y, r, colour, alpha) {
      c.globalAlpha = alpha;
      r *= 2.6;
      c.drawImage(glows[colour]!, x - r, y - r, r * 2, r * 2);
      drawn.push(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4);
    },
    hidden: covered,
    wet,
    // Small ripples only: the name has to stay readable while it rains sparks.
    splash(x, y) {
      if (scrollY < innerHeight && Math.abs(y - waterAt(x)) < 40) pool.splash?.(x / w, touch ? 0.15 : 0.4);
    },
  }) : undefined;
  const menu = document.querySelector<HTMLElement>("nav[aria-label=Main]");
  const streamers = season === "carnival" && !still ? makeStreamers({
    c, touch, water: waterAt, tops: () => pictures, hidden: covered,
    floor: () => innerHeight - (menu?.offsetHeight ?? 0) + 4,
    drew: (x, y, wide, high) => drawn.push(x, y, wide, high),
  }) : undefined;
  /** Throws a streamer in from one side of the screen. */
  const toss = (left: boolean, y: number) => streamers?.launch(left ? -10 : w + 10, y, (left ? 1 : -1) * (260 + w * (0.25 + Math.random() * 0.75)), -120 - Math.random() * 380);

  /** Petals blown in from the side. */
  const gust = (x: number, y: number, way: number, n: number) => {
    for (let i = 0; i < n; i++) powder.push({ x, y: y + (Math.random() - 0.5) * innerHeight * 0.4, vx: way * (200 + Math.random() * w * 0.7), vy: -120 - Math.random() * 160, r: 3 + Math.random() * 3, life: 2.5 + Math.random() * 2, kind: Math.floor(Math.random() * 1000) });
  };
  const butterflies = spring && !still ? makeButterflies({
    c, count: touch ? 2 : 3, hidden: covered,
    drew: (x, y, wide, high) => drawn.push(x, y, wide, high),
    perch() {
      const near = pictures.filter((p) => p.top > scrollY + 60 && p.top < scrollY + innerHeight * 0.75);
      const p = near[Math.floor(Math.random() * near.length)];
      return p && { x: p.left + (p.right - p.left) * (0.1 + Math.random() * 0.8), y: p.top - 14 };
    },
  }) : undefined;
  /** Flowers planted by a click, in page coordinates. They wither after a while. */
  let planted: (Plant & { age: number })[] = [];
  const plant = (x: number, y: number) => {
    for (let i = 0; i < 3; i++) planted.push({
      x: x + (i - 1) * 13, y: y + scrollY, tall: (i === 1 ? 62 : 38) + Math.random() * 18, kind: Math.floor(Math.random() * kinds), green: i, curve: (i - 1) * 0.25 + (Math.random() - 0.5) * 0.2, size: 26 + Math.random() * 10, age: i * -0.15,
    });
    if (planted.length > 45) planted = planted.slice(-45);
  };
  const tend = (t: number, dt: number) => {
    planted = planted.filter((p) => (p.age += dt) < 40);
    c.lineCap = "round";
    for (const p of planted) {
      const y = p.y - scrollY, fade = Math.min(1, 40 - p.age), up = (v: number) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3;
      if (y < -20 || y - p.tall > innerHeight + 30) continue;
      c.globalAlpha = fade;
      drawPlant(c, { ...p, y }, up(p.age / 0.9), up((p.age - 0.5) / 0.8), Math.sin(t * 1.3 + p.x) * 0.06);
      drawn.push(p.x - 60, y - p.tall - 30, 120, p.tall + 40);
    }
  };
  /** Petals that landed on the water and drift on it. */
  let adrift: { x: number; r: number; kind: number; life: number; way: number }[] = [];

  /** Rockets start at the waterline, or at the menu when the water fills the screen. */
  const from = (x: number) => {
    const top = Math.min(waterAt(x), innerHeight - MELT);
    return top < innerHeight * 0.35 ? innerHeight - MELT : top;
  };
  // In the hero streamers come from both sides, and rockets rise on both sides of the portrait.
  // The first rocket writes the year.
  let next = 1.4, shown = 0;
  const show = (dt: number) => {
    next -= dt;
    if (next > 0 || off || scrollY > innerHeight * 0.55) return;
    next = 1.5 + Math.random() * 2.4;
    if (streamers) return toss(shown++ % 2 === 0, innerHeight * (0.12 + Math.random() * 0.25));
    const year = shown++ % 9 === 0 && w > 900;
    const x = w * (year ? 0.82 : Math.random() < 0.5 ? 0.05 + Math.random() * 0.22 : 0.73 + Math.random() * 0.22);
    fireworks!.launch(x, innerHeight * (year ? 0.2 : 0.1 + Math.random() * 0.24), from(x), year ? String(newYear()) : undefined);
  };
  /** Midnight, or the parade. */
  const finale = () => {
    if (off) return;
    for (const x of [0, w]) for (let i = 0; i < (touch ? 60 : 110); i++)
      powder.push({ x, y: innerHeight * 0.8, vx: (x ? -1 : 1) * (120 + Math.random() * w * 0.75), vy: -420 - Math.random() * 520, r: 3 + Math.random() * 3, life: 2.2 + Math.random() * 1.2, kind: Math.floor(Math.random() * 1000) });
    butterflies?.swarm(touch ? 6 : 12);
    if (streamers) for (let i = 0; i < 12; i++) timers.push(window.setTimeout(() => toss(i % 2 === 0, innerHeight * (0.25 + Math.random() * 0.4)), i * 420));
    if (!fireworks) return;
    // On a phone the portrait fills the hero, and the countdown says the year there.
    const hero = scrollY < innerHeight * 0.55, mid = w * (hero ? 0.82 : 0.5);
    // Over the lime end of the page it goes below the text.
    const high = innerHeight * (wet(mid, innerHeight * 0.26) ? 0.78 : 0.26);
    if (!hero || w > 900) fireworks.launch(mid, high, from(mid), String(newYear()));
    for (let i = 0; i < 18; i++) timers.push(window.setTimeout(() => {
      const x = w * (0.06 + Math.random() * 0.88);
      fireworks.launch(x, innerHeight * (0.1 + Math.random() * 0.36), from(x));
    }, 500 + i * 260));
  };
  const click = (e: MouseEvent) => {
    if (off || !(e.target instanceof Element) || e.target.closest("a, button, input, label, summary, [data-dry], [data-snow]")) return;
    fireworks?.launch(e.clientX, e.clientY, innerHeight - MELT);
    if (spring) plant(e.clientX, e.clientY);
    if (streamers) for (const way of [-1, 0.15, 1]) streamers.launch(e.clientX, e.clientY, way * (320 + Math.random() * 260), -420 - Math.random() * 260);
  };
  if (light) {
    addEventListener("festive:finale", finale);
    addEventListener("click", click);
  }

  const settle = (t: number, dt: number) => {
    if (still) for (const l of ledges.values()) if (l.visible) l.garden?.full();
    for (const l of ledges.values()) if (l.visible) l.draw(still ? 90 : t, dt, l.el.parentElement === name ? waterAt : undefined);
  };

  const stop = still
    ? () => clearInterval(timer)
    : onTick((t, dt) => {
        off = document.documentElement.dataset.falling === "off";
        readLine(t);
        paint += dt;
        if (paint > 0.16) {
          look();
          settle(t, off ? 0 : paint);
          paint = 0;
        }

        if (spring) for (const l of ledges.values()) if (l.visible) l.garden?.step(dt);

        // Now and then a piece slides off by itself.
        slide -= dt;
        if (slide < 0 && !off && !spring) {
          slide = 5 + Math.random() * 6;
          const one = [...ledges.values()].filter((l) => l.visible && l.solid);
          const l = one[Math.floor(Math.random() * one.length)], r = l?.el.getBoundingClientRect();
          if (l && r && t > 25) burst(l.brush(r.left + Math.random() * r.width, r.top, 16 + Math.random() * 14), 0, 60);
        }

        const by = scrollY - last;
        last = scrollY;
        // Wipe only where something was drawn, not the whole screen.
        for (let i = 0; i < drawn.length; i += 4) c.clearRect(drawn[i]!, drawn[i + 1]!, drawn[i + 2]!, drawn[i + 3]!);
        drawn.length = 0;
        // Fainter once there is text to read.
        const strength = Math.max(0.6, 1 - (Math.max(0, scrollY - h) / h) * 0.8);
        if (!off) flakes.forEach((f, i) => {
          f.y += f.fall * dt - by * (0.45 + f.r * 0.14);
          if (by > 0 && f.y < -24) f.y += h;
          const x = f.x + Math.sin(t * 0.7 + f.sway) * 14;
          if (f.y > h) return void (flakes[i] = flake(-8 - Math.random() * h * 0.5));
          if (f.y > 0 && wet(x, f.y)) {
            const top = waterAt(x);
            if (Math.abs(f.y - top) < 5 && scrollY < h) pool.splash?.(x / w, f.r * 0.1);
            if (spring && Math.abs(f.y - top) < 5 && adrift.length < 24) adrift.push({ x, r: f.r, kind: f.kind, life: 7, way: Math.sin(f.sway) * 9 });
            // Coloured bands are crossed unseen, so that snow goes on below them.
            if (f.y > top) flakes[i] = flake(-8 - Math.random() * h * 0.5);
            return;
          }
          if (covered(x, f.y)) return;
          c.globalAlpha = (0.4 + f.r * 0.13) * strength;
          dot(x, f.y, f.r, f.kind, t);
        });

        powder = powder.filter((p) => (p.life -= dt) > 0);
        for (const p of powder) {
          p.vy += (spring ? 130 : 520) * dt;
          p.vx *= Math.exp(-1.6 * dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt - by;
          c.globalAlpha = Math.min(1, p.life * 1.6);
          dot(p.x, p.y, p.r, p.kind, t);
        }
        if (fireworks || streamers) show(dt);
        fireworks?.step(dt, by);
        streamers?.step(t, off ? 0 : dt);
        if (spring) {
          tend(t, dt);
          adrift = adrift.filter((p) => (p.life -= dt) > 0);
          for (const p of adrift) {
            const y = waterAt(p.x += p.way * dt);
            if (y > innerHeight) continue;
            c.globalAlpha = Math.min(1, p.life);
            c.drawImage(stamps[p.kind % stamps.length]!, p.x - p.r, y - p.r * 0.7, p.r * 2, p.r * 1.2);
            drawn.push(p.x - p.r - 1, y - p.r - 1, p.r * 2 + 2, p.r * 2 + 2);
          }
          if (!off) butterflies?.step(t, dt);
        }

        // Slow device: fewer flakes.
        slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 40 && flakes.length > 40) { flakes.length = Math.round(flakes.length * 0.6); slow = 0; }
      });
  const timer = still ? window.setInterval(() => { readLine(2); settle(2, 0.5); }, 400) : 0;

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    risen.disconnect();
    near.disconnect();
    timers.forEach(clearTimeout);
    removeEventListener("pointermove", move);
    removeEventListener("pointerdown", move);
    removeEventListener("resize", resize);
    removeEventListener("festive:finale", finale);
    removeEventListener("click", click);
    ledges.forEach((l) => l.remove());
    ledges.clear();
    sky.remove();
  };
}
