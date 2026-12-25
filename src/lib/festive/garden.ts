/** Spring: wild flowers that grow on edges, bend away from the pointer and lose their petals. */
export const petals = ["#ffd3e2", "#ffb3cf", "#ffffff", "#ff8fb8"];
const greens = ["#2f9e55", "#1f7f43", "#54b869"];
const SIZE = 48;

/** One flower head, drawn once and then stamped. All of them face up from the middle of the sheet. */
const heads: ((c: CanvasRenderingContext2D) => void)[] = [
  ...[["#ffffff", "#ffc21a"], ["#ff9cc2", "#ffe07a"], ["#a98bff", "#ffe07a"]].map(([petal, eye]) => (c: CanvasRenderingContext2D) => ring(c, 9, 4.2, 10, petal!, eye!)),
  ...[["#ff6a4d", "#3a1020"], ["#ffc21a", "#b56a00"], ["#5cc8ff", "#ffffff"]].map(([petal, eye]) => (c: CanvasRenderingContext2D) => ring(c, 5, 8.5, 9.5, petal!, eye!)),
  ...["#ff4b6e", "#ffb01f", "#c07bff"].map((colour) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(-11, -14);
    c.quadraticCurveTo(-15, 13, 0, 14);
    c.quadraticCurveTo(15, 13, 11, -14);
    c.lineTo(5, -5);
    c.lineTo(0, -17);
    c.lineTo(-5, -5);
    c.fill();
    c.fillStyle = "#ffffff40";
    c.beginPath();
    c.ellipse(-6, 1, 2.4, 8, 0.12, 0, 6.3);
    c.fill();
  }),
];
function ring(c: CanvasRenderingContext2D, n: number, wide: number, long: number, petal: string, eye: string) {
  c.fillStyle = petal;
  c.strokeStyle = "#0a161330";
  for (let i = 0; i < n; i++) {
    c.save();
    c.rotate((i / n) * 6.283);
    c.beginPath();
    c.ellipse(0, -long - 1.5, wide, long, 0, 0, 6.3);
    c.fill();
    c.stroke();
    c.restore();
  }
  c.fillStyle = eye;
  c.beginPath();
  c.arc(0, 0, 5.5, 0, 6.3);
  c.fill();
}
let sheets: HTMLCanvasElement[] | undefined;
const stamps = () => (sheets ??= heads.map((paint) => {
  const k = document.createElement("canvas");
  k.width = k.height = SIZE * 2;
  const c = k.getContext("2d")!;
  c.setTransform(2, 0, 0, 2, SIZE, SIZE);
  paint(c);
  return k;
}));
export const kinds = heads.length;

export type Plant = { x: number; y: number; tall: number; kind: number; green: number; curve: number; size: number };

/** Draws a plant from its foot up. grown and bloom go from 0 to 1, lean is how far it bends. */
export function drawPlant(c: CanvasRenderingContext2D, p: Plant, grown: number, bloom: number, lean: number) {
  if (grown < 0.03) return;
  const high = p.tall * grown, tipX = p.x + (p.curve + lean) * high, tipY = p.y - high * (1 - Math.min(0.5, lean * lean * 0.35));
  const flower = p.kind >= 0;
  c.strokeStyle = greens[p.green]!;
  c.lineWidth = Math.max(1, p.size * (flower ? 0.11 : 0.16));
  c.beginPath();
  c.moveTo(p.x, p.y + 1);
  c.quadraticCurveTo(p.x + p.curve * high * 0.1, p.y - high * 0.6, tipX, tipY);
  c.stroke();
  if (!flower) return;
  if (p.tall > 16) {
    c.fillStyle = greens[p.green]!;
    c.beginPath();
    const side = p.curve > 0 ? 1 : -1, y = p.y - high * 0.3, l = p.size * 0.55 * grown;
    c.moveTo(p.x, y);
    c.quadraticCurveTo(p.x + side * l * 0.5, y - l * 0.9, p.x + side * l, y - l * 0.7);
    c.quadraticCurveTo(p.x + side * l * 0.7, y, p.x, y);
    c.fill();
  }
  const r = p.size * (0.25 + 0.75 * bloom) * Math.min(1, grown * 1.3);
  c.save();
  c.translate(tipX, tipY);
  c.rotate((p.curve + lean) * 0.9);
  c.drawImage(stamps()[p.kind]!, -r / 2, -r / 2, r, r);
  c.restore();
}

const ease = (v: number) => 1 - (1 - Math.max(0, Math.min(1, v))) ** 3;

/** The plants along one edge. */
export function makeGarden(c: CanvasRenderingContext2D, text: boolean, phase: number) {
  type Rooted = Plant & { at: number; wait: number; lean: number; push: number; bloom: number; sunk: boolean };
  let plants: Rooted[] = [], w = 0, h = 0, ratio = 1, age = 0, lively = true, wait = 0;

  const sow = (step: number, edge: Float32Array, most: Float32Array, pad: number, size: readonly [w: number, h: number, ratio: number]) => {
    [w, h, ratio] = size;
    let seed = phase;
    const any = () => (seed = (seed * 16807 + 0.137) % 1), n = most.length;
    plants = [];
    for (let i = 1, k = 0; i < n; i += Math.ceil((text ? 2.5 : 4.5) + any() * (text ? 3.5 : 3)), k++) {
      const room = most[i]!;
      if (!(room > 3)) continue;
      const flower = k % 3 === 0, tall = room * (flower ? 0.55 + any() * 0.45 : 0.25 + any() * 0.35);
      plants.push({
        at: i, x: i * step, y: pad + edge[i]!, tall, kind: flower ? Math.floor(any() * kinds) : -1, green: Math.floor(any() * 3), curve: (any() - 0.5) * 0.5,
        size: flower ? Math.min(text ? 15 : 24, 5 + room * (0.32 + any() * 0.18)) : 9,
        wait: (i / n) * (text ? 0.5 : 1.4) + any() * 0.5, lean: 0, push: 0, bloom: 1, sunk: false,
      });
    }
    lively = true;
  };

  const paint = () => {
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineCap = "round";
    for (const p of plants) if (!p.sunk) drawPlant(c, p, ease((age - p.wait) / 1.5), ease((age - p.wait - 0.8) / 1.2) * p.bloom, p.lean);
  };

  /** Called every frame, but only draws while something moves, and then thirty times a second. */
  const step = (frame: number) => {
    if (!lively) return;
    wait += frame;
    if (wait < 0.03) return;
    const dt = Math.min(wait, 0.05);
    wait = 0;
    age += dt;
    lively = age < 4.2;
    for (const p of plants) {
      p.bloom = Math.min(1, p.bloom + dt / 9);
      if (p.lean || p.push) {
        p.push = (p.push - p.lean * 60 * dt) * Math.exp(-4 * dt);
        p.lean += p.push * dt;
        if (Math.abs(p.lean) + Math.abs(p.push) < 0.02) p.lean = p.push = 0;
      }
      if (p.lean || p.bloom < 1) lively = true;
    }
    paint();
  };

  /** Everything grown at once, for people who asked for less motion. */
  const full = () => {
    if (!lively) return;
    age = 9;
    lively = false;
    paint();
  };

  /** Plants whose foot is under water go, and grow again when it falls. */
  const flood = (under: (p: Plant) => boolean) => {
    for (const p of plants) {
      const now = under(p);
      if (now === p.sunk) continue;
      p.sunk = now;
      p.wait = age;
      lively = true;
    }
    if (lively) age = Math.min(age, Math.max(...plants.map((p) => p.wait)) + 4);
  };

  /** Bends the plants near a point. A quick stroke also takes petals, and says where from. */
  const brush = (x: number, y: number, reach: number, speed: number) => {
    const gone: { x: number; y: number; depth: number }[] = [];
    for (const p of plants) {
      const near = 1 - Math.abs(p.x - x) / (reach * 1.6);
      if (near <= 0 || y < p.y - p.tall - reach || y > p.y + reach) continue;
      p.push = Math.max(-9, Math.min(9, p.push + (speed / 60 + (p.x < x ? -1 : 1) * 0.8) * near));
      lively = true;
      if (p.kind >= 0 && Math.abs(speed) > 260 && p.bloom > 0.8 && age > p.wait + 2) {
        p.bloom = 0.15;
        gone.push({ x: p.x, y: p.y - p.tall, depth: 12 }, { x: p.x, y: p.y - p.tall, depth: 12 });
      }
    }
    return gone;
  };

  return { sow, step, full, flood, brush };
}
