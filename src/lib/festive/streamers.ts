/**
 * Paper streamers. Each one is a rope of points, kept in page coordinates, drawn as a
 * ribbon that winds around it. They hang over the pictures they land on and float on water.
 */
type Rope = {
  x: Float32Array; y: Float32Array; vx: Float32Array; vy: Float32Array;
  colour: number; twist: number; age: number; life: number;
  /** Thrown from below the waterline, so it only meets the water of the menu. */
  under: boolean;
};
type Top = { left: number; right: number; top: number };

const papers = [["#ff4b5c", "#a81f35"], ["#ffc21a", "#b57a00"], ["#2f8bff", "#1450a8"], ["#ff5fae", "#b02a72"], ["#1fb866", "#0b6b3b"], ["#8d63ff", "#5030b0"]] as const;
const N = 22;

type World = {
  c: CanvasRenderingContext2D;
  touch: boolean;
  /** The highest water at x on the screen. */
  water: (x: number) => number;
  /** The water of the menu, which is always at the bottom of the screen. */
  floor: () => number;
  tops: () => readonly Top[];
  hidden: (x: number, y: number) => boolean;
  drew: (x: number, y: number, w: number, h: number) => void;
};

export function makeStreamers({ c, touch, water, floor, tops, hidden, drew }: World) {
  const seg = touch ? 10 : 15, wide = touch ? 4 : 5.5, most = touch ? 5 : 12, cuts = touch ? 3 : 4;
  let ropes: Rope[] = [], shade = Math.floor(Math.random() * papers.length);

  /** Throws one from a point on the screen. */
  const launch = (x: number, y: number, vx: number, vy: number) => {
    const old = ropes.filter((r) => r.life - r.age > 1);
    if (old.length >= most) old[0]!.life = old[0]!.age + 1;
    const fill = (f: (i: number) => number) => Float32Array.from({ length: N }, (_, i) => f(i));
    // The front flies and the end stays behind, which is what unrolls it.
    const pull = (i: number) => 1 - (0.85 * i) / N;
    ropes.push({
      x: fill((i) => x - i * 0.1), y: fill((i) => y + scrollY + i * 0.1),
      vx: fill((i) => vx * pull(i) + (Math.random() - 0.5) * 50), vy: fill((i) => vy * pull(i) + (Math.random() - 0.5) * 50),
      colour: shade++ % papers.length, twist: Math.random() * 6.3, age: 0, life: 13 + Math.random() * 5, under: y > water(x),
    });
  };

  const step = (t: number, dt: number) => {
    const ground = tops(), bed = floor();
    ropes = ropes.filter((r) => (r.age += dt) < r.life && r.y.some((y) => y - scrollY < innerHeight + 200 && y - scrollY > -innerHeight));
    if (dt > 0) for (const r of ropes) {
      const { x, y, vx, vy } = r, ox = x.slice(), oy = y.slice(), slow = Math.exp(-1.7 * dt);
      for (let i = 0; i < N; i++) {
        vx[i] = (vx[i]! + Math.sin(t * 2.1 + i * 0.5 + r.twist) * 60 * dt) * slow;
        vy[i] = (vy[i]! + 210 * dt) * slow;
        x[i]! += vx[i]! * dt;
        y[i]! += vy[i]! * dt;
      }
      for (let pass = 0; pass < 4; pass++) for (let i = 1; i < N; i++) {
        const dx = x[i]! - x[i - 1]!, dy = y[i]! - y[i - 1]!, d = Math.hypot(dx, dy);
        if (d <= seg) continue;
        const k = (d - seg) / d / 2;
        x[i - 1]! += dx * k; y[i - 1]! += dy * k;
        x[i]! -= dx * k; y[i]! -= dy * k;
      }
      for (let i = 0; i < N; i++) {
        const on = ground.find((g) => x[i]! > g.left && x[i]! < g.right && oy[i]! <= g.top + 1 && y[i]! >= g.top - 1);
        if (on) {
          y[i] = on.top - 1;
          x[i] = ox[i]! + (x[i]! - ox[i]!) * 0.15;
        }
        const pool = r.under ? Infinity : water(x[i]!), sea = Math.min(pool, bed) + scrollY;
        if (y[i]! > sea && y[i]! < sea + 90) {
          y[i] = sea;
          x[i] = ox[i]! + (x[i]! - ox[i]!) * 0.9;
        }
        vx[i] = (x[i]! - ox[i]!) / dt;
        vy[i] = (y[i]! - oy[i]!) / dt;
      }
    }
    c.lineWidth = wide;
    c.lineJoin = "round";
    for (const r of ropes) {
      const front = new Path2D(), back = new Path2D();
      let left = Infinity, right = -Infinity, high = Infinity, low = -Infinity, before = 0;
      for (let i = 0; i < N - 1; i++) {
        const ax = r.x[i]!, ay = r.y[i]! - scrollY, bx = r.x[i + 1]!, by = r.y[i + 1]! - scrollY;
        if (hidden((ax + bx) / 2, (ay + by) / 2)) { before = 0; continue; }
        const d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d;
        for (let k = 0; k <= cuts; k++) {
          const f = k / cuts, turn = (i + f) * 1.5 + r.twist, side = Math.sin(turn) > 0 ? 1 : -1, out = Math.cos(turn) * wide * 0.95;
          const px = ax + (bx - ax) * f + nx * out, py = ay + (by - ay) * f + ny * out;
          const path = side > 0 ? front : back;
          if (before === 0) path.moveTo(px, py);
          else {
            (before > 0 ? front : back).lineTo(px, py);
            if (side !== before) path.moveTo(px, py);
          }
          before = side;
          left = Math.min(left, px); right = Math.max(right, px); high = Math.min(high, py); low = Math.max(low, py);
        }
      }
      if (left > right) continue;
      c.globalAlpha = Math.min(1, r.life - r.age);
      c.strokeStyle = papers[r.colour]![1];
      c.stroke(back);
      c.strokeStyle = papers[r.colour]![0];
      c.stroke(front);
      drew(left - 8, high - 8, right - left + 16, low - high + 16);
    }
  };

  /** Pushes what is within reach of the pointer. */
  const push = (px: number, py: number, vx: number, vy: number) => {
    for (const r of ropes) for (let i = 0; i < N; i++) {
      const near = 1 - Math.hypot(r.x[i]! - px, r.y[i]! - scrollY - py) / 44;
      if (near <= 0) continue;
      r.vx[i]! += vx * near;
      r.vy[i]! += (vy - 90) * near;
      r.y[i]! -= 2;
    }
  };

  return { launch, step, push };
}
