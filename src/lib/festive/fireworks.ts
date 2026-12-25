/** Fireworks: rockets that leave the water, burst, and rain back into it. */
type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number; c: number; drag: number; hold: number; free: boolean };
type Rocket = { x: number; y: number; vx: number; vy: number; c: number; word?: string; free: boolean; size: number };

export const colours = ["#d2ff3a", "#f2cd2e", "#ff5a4f", "#5cc8ff", "#ffffff", "#ff9d5c"];
/** The same places in the list, for sparks over the lime sections, where bright ones would not show. */
export const dark = ["#0a1613", "#d3202e", "#5b3fd6", "#0b6fb8", "#0a1613", "#04704d"];
const PULL = 420;

type World = {
  size: () => { w: number; touch: boolean };
  /** Draws a glowing dot of colour c. */
  glow: (x: number, y: number, r: number, c: number, alpha: number) => void;
  /** True where a photograph, a demo or somebody in front hides the sky. */
  hidden: (x: number, y: number) => boolean;
  wet: (x: number, y: number) => boolean;
  /** Something small fell into the water, or left it. */
  splash: (x: number, y: number) => void;
};

export function makeFireworks({ size, glow, hidden, wet, splash }: World) {
  let sparks: Spark[] = [], rockets: Rocket[] = [];
  const add = (s: Omit<Spark, "age">) => {
    if (sparks.length < (size().touch ? 420 : 900)) sparks.push({ ...s, c: s.free ? s.c + colours.length : s.c, age: 0 });
  };

  /** Sends a rocket from y0 to burst at x, y. */
  const launch = (x: number, y: number, y0: number, word?: string) => {
    const { w } = size();
    if (rockets.length > 14) return;
    const up = Math.max(60, y0 - y), vy = -Math.sqrt(2 * PULL * up), drift = (Math.random() - 0.5) * 70;
    rockets.push({ x: x - (drift * -vy) / PULL, y: y0, vx: drift, vy, c: Math.floor(Math.random() * colours.length), word, free: wet(x, y), size: Math.min(1, 0.55 + w / 2600) * (0.8 + Math.random() * 0.4) });
    splash(x, y0);
  };

  const burst = (r: Rocket) => {
    const { w, touch } = size();
    if (r.word) {
      const wide = Math.min(w * 0.74, Math.max(230, w * 0.27));
      for (const [px, py] of letters(r.word, wide, touch ? 7 : 6))
        add({ x: r.x, y: r.y, vx: px * 3.4, vy: py * 3.4, life: 3.1 + Math.random() * 0.6, r: 2.6, c: Math.random() < 0.8 ? 1 : 4, drag: 3.4, hold: 1.7, free: r.free });
      return;
    }
    const kind = Math.random(), n = touch ? 48 : 96, other = Math.floor(Math.random() * colours.length);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + Math.random() * 0.1;
      if (kind < 0.25) {
        // Willow: gold, slow to die, hanging down.
        const v = 260 * r.size * (0.35 + Math.random() * 0.65);
        add({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: 1.9 + Math.random() * 0.8, r: 1.9, c: 1, drag: 1.5, hold: 0, free: r.free });
      } else {
        // A round shell seen from the side, sometimes with a second colour inside.
        const inner = kind > 0.6 && i % 3 === 0, z = Math.random() * 2 - 1;
        const v = 390 * r.size * (inner ? 0.45 : 1) * (kind < 0.42 ? 1 : Math.sqrt(1 - z * z * 0.8));
        add({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 + Math.random() * 0.6, r: 2.3, c: inner ? other : r.c, drag: 2.3, hold: 0, free: r.free });
      }
    }
  };

  const step = (dt: number, by: number) => {
    rockets = rockets.filter((r) => {
      r.vy += PULL * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt - by;
      if (r.vy > -25) return burst(r), false;
      if (Math.random() < 0.5) add({ x: r.x, y: r.y + 6, vx: (Math.random() - 0.5) * 24, vy: 40, life: 0.4, r: 1.3, c: 1, drag: 1, hold: 0, free: r.free });
      if (!hidden(r.x, r.y)) glow(r.x, r.y, 3, r.free ? 4 + colours.length : 4, 0.95);
      return true;
    });
    sparks = sparks.filter((s) => {
      s.age += dt;
      if (s.age > s.life) return false;
      const slow = Math.exp(-s.drag * dt);
      s.vx *= slow;
      s.vy = s.vy * slow + (s.age > s.hold ? 95 * dt : 0);
      s.x += s.vx * dt;
      s.y += s.vy * dt - by;
      if (!s.free && wet(s.x, s.y)) {
        if (Math.random() < 0.12) splash(s.x, s.y);
        return false;
      }
      if (hidden(s.x, s.y)) return true;
      const left = 1 - s.age / s.life, alpha = Math.min(1, left * 1.7) * (left < 0.4 ? 0.65 + Math.random() * 0.35 : 1);
      glow(s.x, s.y, s.r * (0.6 + left * 0.5), s.c, alpha);
      if (Math.abs(s.vx) + Math.abs(s.vy) > 70) glow(s.x - s.vx * 0.025, s.y - s.vy * 0.025, s.r * 0.65, s.c, alpha * 0.5);
      return true;
    });
  };

  return { launch, step, busy: () => rockets.length > 0 || sparks.length > 0 };
}

/** Points that spell a word, measured from its middle. */
function letters(word: string, wide: number, gap: number) {
  const k = document.createElement("canvas"), c = k.getContext("2d", { willReadFrequently: true })!;
  const font = (px: number) => `800 ${px}px ${getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "sans-serif"}`;
  c.font = font(100);
  const px = (100 * wide) / c.measureText(word).width;
  k.width = Math.ceil(wide);
  k.height = Math.ceil(px);
  c.font = font(px);
  c.textBaseline = "middle";
  c.fillText(word, 0, px / 2);
  const { data } = c.getImageData(0, 0, k.width, k.height), points: [number, number][] = [];
  for (let y = 0; y < k.height; y += gap) for (let x = 0; x < k.width; x += gap) if (data[(y * k.width + x) * 4 + 3]! > 120) points.push([x - wide / 2, y - px / 2]);
  return points;
}
