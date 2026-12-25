import { makeGarden } from "./garden";

/**
 * One place where snow, or confetti, settles, or where flowers grow: the top edge of a picture, or of the letters in a word.
 * It keeps its own small canvas next to the element, so it moves with the page.
 */
const STEP = 2;
/** Paper for the seasons that have it: cut pieces at New Year, punched rounds at Carnival. */
export const confetti = {
  newyear: ["#d2ff3a", "#f2cd2e", "#ff5a4f", "#5cc8ff", "#edf1e6", "#0e8a58"],
  carnival: ["#ff4b5c", "#ffc21a", "#2f8bff", "#ff5fae", "#1fb866", "#8d63ff"],
} as const;
type Cover = keyof typeof confetti | "flowers";
/** Seconds for a bare ledge to become about two thirds full. */
const FILL = 45;
/** Seconds for snow to come back where somebody brushed it off. */
const RETURN = 30;

export type Ledge = {
  el: Element;
  /** Pictures stop falling snow. Letters let it pass. */
  solid: boolean;
  visible: boolean;
  measure: () => void;
  draw: (age: number, dt: number, melts?: (x: number) => number) => void;
  /** Clears the snow within reach of a point on the screen. Returns where it lay and how deep it was. */
  brush: (x: number, y: number, reach: number, speed?: number) => { x: number; y: number; depth: number }[];
  remove: () => void;
  /** Flowers move between two calls of draw. */
  garden?: ReturnType<typeof makeGarden>;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function makeLedge(el: Element, text: boolean, cover?: Cover): Ledge {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const c = canvas.getContext("2d")!;
  const host = positioned(el);
  host.appendChild(canvas);
  const phase = Math.random() * 100;
  const garden = cover === "flowers" ? makeGarden(c, text, phase) : undefined;
  const paper = cover === "flowers" ? undefined : cover;

  let w = 0, h = 0, pad = 0, n = 0, ratio = 1;
  /** For each column: height of the edge, how deep snow can get there, and how much is left after brushing. */
  let edge = new Float32Array(0), most = new Float32Array(0), left = new Float32Array(0), depth = new Float32Array(0);

  /** Each piece of confetti: its column, how high in the pile it lies, and how it fell. */
  let pieces: { i: number; level: number; turn: number; size: number; colour: string; on: boolean }[] = [];
  const scatter = () => {
    // The same pile every time it is measured.
    let seed = phase;
    const any = () => (seed = (seed * 16807 + 0.137) % 1);
    pieces = [];
    for (let i = 1; i < n; i += 2)
      for (let up = 0; up < most[i]!; up += 2.6)
        pieces.push({ i, level: up / most[i]!, turn: any() * 3.1, size: (text ? Math.min(2.6, pad * 0.16) : 3.6) + any() * (text ? 1.8 : 2.4), colour: confetti[paper!][Math.floor(any() * confetti[paper!].length)]!, on: false });
  };

  const measure = () => {
    const r = el.getBoundingClientRect();
    if (!r.width) return void (n = 0);
    const at = host.getBoundingClientRect();
    const size = text ? parseFloat(getComputedStyle(el).fontSize) : 0;
    const max = garden ? (text ? clamp(size * 0.2, 7, 30) : Math.min(clamp(r.width * 0.11, 22, 58), r.height * 0.36)) : text ? clamp(size * 0.085, 3.5, 17) : clamp(r.width * 0.055, 9, 32);
    const before = n;
    w = r.width;
    pad = Math.ceil(max * 1.4 + 6);
    h = text ? r.height + pad : pad + 40;
    n = Math.ceil(w / STEP) + 1;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(w * ratio);
    canvas.height = Math.ceil(h * ratio);
    Object.assign(canvas.style, {
      position: "absolute", inset: "auto", zIndex: "3", opacity: "1", transition: "none", pointerEvents: "none", maxWidth: "none",
      left: `${r.left - at.left - host.clientLeft + host.scrollLeft}px`, top: `${r.top - at.top - host.clientTop - pad}px`, width: `${w}px`, height: `${h}px`,
    });
    edge = text ? skyline(el, r, n) : corners(el, r, n);
    most = new Float32Array(n);
    depth = new Float32Array(n);
    if (before !== n) left = new Float32Array(n).fill(1);

    // Snow holds on level ground, thins out on slopes and rounds off where the ground ends.
    const reach = Math.max(3, Math.round((text ? max * 1.1 : max * 0.9) / STEP));
    for (let i = 0; i < n; i++) {
      if (Number.isNaN(edge[i]!)) continue;
      let near = reach;
      for (let k = 1; k < reach; k++) if (broken(i, i + k) || broken(i, i - k)) { near = k; break; }
      const slope = Math.abs((edge[Math.min(n - 1, i + 2)] || edge[i]!) - (edge[Math.max(0, i - 2)] || edge[i]!)) / (4 * STEP);
      const x = i * STEP + phase;
      const lumps = 0.74 + 0.16 * Math.sin(x * 0.021) + 0.1 * Math.sin(x * 0.057 + 2);
      most[i] = max * lumps * Math.sqrt(1 - (1 - near / reach) ** 2) * clamp(1.25 - slope, 0, 1);
    }
    if (paper) scatter();
    garden?.sow(STEP, edge, most, pad, [w, h, ratio]);
  };
  const broken = (i: number, k: number) => k < 0 || k >= n || Number.isNaN(edge[k]!) || Math.abs(edge[k]! - edge[k > i ? k - 1 : k + 1]!) > 5;

  const draw: Ledge["draw"] = (age, dt, melts) => {
    if (!n) return;
    if (garden) {
      if (melts) {
        const top = canvas.getBoundingClientRect();
        garden.flood((p) => p.y + top.top > melts(top.left + p.x) - 3);
      }
      return;
    }
    const full = 1 - Math.exp(-age / FILL);
    const top = melts ? canvas.getBoundingClientRect() : undefined;
    for (let i = 0; i < n; i++) {
      left[i] = Math.min(1, left[i]! + dt / RETURN);
      // Under water there is no snow, and it starts again when the water goes down.
      if (top && edge[i]! + pad + top.top > melts!(top.left + i * STEP) - 3) left[i] = 0;
      const goal = most[i]! * full * left[i]!;
      depth[i] = depth[i]! + (goal - depth[i]!) * Math.min(1, dt * 6);
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (paper) return pile();
    c.clearRect(0, 0, w, h);
    const y = (i: number) => pad + edge[i]! - depth[i]!;
    for (let i = 0; i < n; i++) {
      if (Number.isNaN(edge[i]!) || depth[i]! < 0.4) continue;
      const from = i;
      c.beginPath();
      c.moveTo(i * STEP, pad + edge[i]! + 1);
      let low = Infinity;
      for (; i < n && depth[i]! >= 0.4 && (i === from || Math.abs(edge[i]! - edge[i - 1]!) <= 5); i++) {
        c.lineTo(i * STEP, y(i));
        low = Math.min(low, y(i));
      }
      const to = i - 1;
      for (let k = to; k >= from; k--) c.lineTo(k * STEP, pad + edge[k]! + 1 + Math.min(3, depth[k]! * 0.16));
      c.closePath();
      const shade = c.createLinearGradient(0, low, 0, low + 26);
      shade.addColorStop(0, "#fff");
      shade.addColorStop(1, "#c3d5da");
      c.fillStyle = shade;
      c.fill();
      // A thin cool line under the snow keeps white on white readable.
      c.beginPath();
      for (let k = from; k <= to; k++) c.lineTo(k * STEP, pad + edge[k]! + 1 + Math.min(3, depth[k]! * 0.16));
      c.strokeStyle = "#5f7f8a8c";
      c.lineWidth = 1.2;
      c.stroke();
      if (i > from) i--;
    }
  };

  /** New pieces go on top of the picture as it is. It only starts over when some are gone. */
  const pile = () => {
    const lies = (p: (typeof pieces)[number]) => depth[p.i]! > 0.5 && depth[p.i]! >= p.level * most[p.i]!;
    if (pieces.some((p) => p.on && !lies(p))) {
      c.clearRect(0, 0, w, h);
      for (const p of pieces) p.on = false;
    }
    for (const p of pieces) {
      if (p.on || !lies(p)) continue;
      p.on = true;
      const cos = Math.cos(p.turn) * ratio, sin = Math.sin(p.turn) * ratio;
      c.setTransform(cos, sin, -sin, cos, ratio * p.i * STEP, ratio * (pad + edge[p.i]! - 1 - p.level * most[p.i]!));
      c.fillStyle = p.colour;
      if (paper === "newyear") c.fillRect(-p.size / 2, -p.size / 3.4, p.size, p.size / 1.7);
      else {
        c.beginPath();
        c.ellipse(0, 0, p.size * 0.52, p.size * 0.4, 0, 0, 6.3);
        c.fill();
      }
    }
  };

  return {
    el, solid: !text, visible: false, measure, draw, garden,
    brush(x, y, reach, speed = 0) {
      const gone: { x: number; y: number; depth: number }[] = [];
      if (!n) return gone;
      const r = canvas.getBoundingClientRect();
      if (x < r.left - reach || x > r.right + reach || y < r.top - reach || y > r.bottom + reach) return gone;
      if (garden) return garden.brush(x - r.left, y - r.top, reach, speed).map((g) => ({ ...g, x: g.x + r.left, y: g.y + r.top }));
      for (let i = Math.max(0, Math.floor((x - reach - r.left) / STEP)); i < n && i * STEP + r.left < x + reach; i++) {
        const top = r.top + pad + edge[i]! - depth[i]!;
        if (!(depth[i]! > 0.6) || y < top - reach || y > top + depth[i]! + reach) continue;
        const near = 1 - Math.abs(i * STEP + r.left - x) / reach;
        if (near <= 0) continue;
        gone.push({ x: i * STEP + r.left, y: top, depth: depth[i]! });
        left[i] = Math.min(left[i]!, Math.max(0, 0.55 - near));
        depth[i] = Math.min(depth[i]!, most[i]! * left[i]!);
      }
      return gone;
    },
    remove: () => canvas.remove(),
  };
}

function positioned(el: Element) {
  let p = el.parentElement!;
  while (p !== document.body && (!(p instanceof HTMLElement) || getComputedStyle(p).position === "static")) p = p.parentElement!;
  return p;
}

/** The top edge of a box, with its rounded corners. */
function corners(el: Element, r: DOMRect, n: number) {
  const [a = "0", b = a] = getComputedStyle(el).borderTopLeftRadius.split(" ");
  const px = (v: string, whole: number) => (v.endsWith("%") ? (parseFloat(v) / 100) * whole : parseFloat(v)) || 0;
  const rx = px(a, r.width), ry = px(b, r.height);
  return Float32Array.from({ length: n }, (_, i) => {
    const d = Math.min(i * STEP, r.width - i * STEP);
    return d < rx ? ry * (1 - Math.sqrt(Math.max(0, 1 - (1 - d / rx) ** 2))) : 0;
  });
}

/** The highest ink in each column of a word, read from the letters themselves. */
function skyline(el: Element, r: DOMRect, n: number) {
  const k = document.createElement("canvas");
  k.width = n;
  k.height = Math.ceil(r.height / STEP);
  const c = k.getContext("2d", { willReadFrequently: true })!;
  const style = getComputedStyle(el);
  c.scale(1 / STEP, 1 / STEP);
  c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = c.measureText("R"), text = el.firstChild!, range = document.createRange();
  for (let i = 0; i < text.textContent!.length; i++) {
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const g = range.getBoundingClientRect();
    c.fillText(text.textContent![i]!, g.left - r.left, g.top - r.top + (g.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
  }
  const { data } = c.getImageData(0, 0, k.width, k.height);
  return Float32Array.from({ length: n }, (_, x) => {
    for (let y = 0; y < k.height; y++) if (data[(y * k.width + x) * 4 + 3]! > 110) return y * STEP;
    return NaN;
  });
}
