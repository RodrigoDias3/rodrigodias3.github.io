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
  sky.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100lvh;z-index:6;pointer-events:none";
  document.body.appendChild(sky);
  const c = sky.getContext("2d")!;

  const touch = matchMedia("(pointer: coarse)").matches;
  let w = 0, h = 0, flakes: Flake[] = [], powder: Powder[] = [];
  let off = document.documentElement.dataset.snow === "off";
  const flake = (y: number): Flake => {
    const near = Math.random() ** 2;
    return { x: Math.random() * w, y, r: 1.2 + near * 2.8, fall: 32 + near * 52, sway: Math.random() * 6.3 };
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
    flakes = still ? [] : Array.from({ length: Math.min(200, Math.round(45 + (w * h) / 11000)) }, () => flake(Math.random() * h));
  };
  resize();

  // One round flake, drawn once and stamped everywhere.
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 24;
  const ink = stamp.getContext("2d")!;
  ink.fillStyle = "#fff";
  ink.arc(12, 12, 11, 0, 6.3);
  ink.fill();
  const drawn: number[] = [];
  const dot = (x: number, y: number, r: number) => {
    c.drawImage(stamp, x - r, y - r, r * 2, r * 2);
    drawn.push(x - r - 2, y - r - 2, r * 2 + 4);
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

  // Reading positions makes the browser stop and lay the page out, so that is done a few
  // times a second, in page coordinates, and scrolling is added afterwards.
  type Box = { left: number; right: number; top: number; bottom: number };
  let solids: Box[] = [], melts: Box[] = [], stands: { shape: Shape; hero: boolean; left: number; top: number; w: number; h: number }[] = [];
  /** Which parts of a cut-out are solid, at a quarter of its size. */
  type Shape = { w: number; h: number; solid: Uint8Array };
  const shapes = new Map<HTMLImageElement, Shape>();
  const box = (e: Element): Box | undefined => {
    const r = e.getBoundingClientRect();
    return r.bottom < -h || r.top > h * 2 ? undefined : { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY };
  };
  const look = () => {
    solids = [...[...ledges.values()].filter((l) => l.solid && l.visible).map((l) => l.el), ...dry].map(box).filter((b) => b !== undefined);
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
  const settle = (t: number, dt: number) => {
    for (const l of ledges.values()) if (l.visible) l.draw(still ? 90 : t, dt, l.el.parentElement === name ? waterAt : undefined);
  };

  const stop = still
    ? () => clearInterval(timer)
    : onTick((t, dt) => {
        off = document.documentElement.dataset.snow === "off";
        readLine(t);
        paint += dt;
        if (paint > 0.16) {
          look();
          settle(t, off ? 0 : paint);
          paint = 0;
        }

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
        // Wipe only where something was drawn, not the whole screen.
        for (let i = 0; i < drawn.length; i += 3) c.clearRect(drawn[i]!, drawn[i + 1]!, drawn[i + 2]!, drawn[i + 2]!);
        drawn.length = 0;
        // Fainter once there is text to read.
        const strength = Math.max(0.6, 1 - (Math.max(0, scrollY - h) / h) * 0.8);
        const wet = (x: number, y: number) => y > Math.min(waterAt(x), innerHeight - MELT) || melts.some((r) => y + scrollY > r.top - 20 && y + scrollY < r.bottom);
        if (!off) flakes.forEach((f, i) => {
          f.y += f.fall * dt - by * (0.45 + f.r * 0.14);
          if (by > 0 && f.y < -24) f.y += h;
          const x = f.x + Math.sin(t * 0.7 + f.sway) * 14;
          if (f.y > h) return void (flakes[i] = flake(-8 - Math.random() * h * 0.5));
          if (f.y > 0 && wet(x, f.y)) {
            const top = waterAt(x);
            if (Math.abs(f.y - top) < 5 && scrollY < h) pool.splash?.(x / w, f.r * 0.1);
            // Coloured bands are crossed unseen, so that snow goes on below them.
            if (f.y > top) flakes[i] = flake(-8 - Math.random() * h * 0.5);
            return;
          }
          if (solids.some((r) => x > r.left && x < r.right && f.y + scrollY > r.top && f.y + scrollY < r.bottom) || behind(x, f.y)) return;
          c.globalAlpha = (0.4 + f.r * 0.13) * strength;
          dot(x, f.y, f.r);
        });

        powder = powder.filter((p) => (p.life -= dt) > 0);
        for (const p of powder) {
          p.vy += 520 * dt;
          p.vx *= Math.exp(-1.6 * dt);
          p.x += p.vx * dt;
          p.y += p.vy * dt - by;
          c.globalAlpha = Math.min(1, p.life * 1.6);
          dot(p.x, p.y, p.r);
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
    ledges.forEach((l) => l.remove());
    ledges.clear();
    sky.remove();
  };
}
