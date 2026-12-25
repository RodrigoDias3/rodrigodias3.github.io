/** A few butterflies. They rest on pictures and headings, and leave when the pointer comes close. */
type Point = { x: number; y: number };
type Fly = Point & { vx: number; vy: number; to: Point; rest: number; colour: number; beat: number; tired: number };
const wings = [["#ffb01f", "#ff6a4d"], ["#5cc8ff", "#2f6bff"], ["#ff9cc2", "#c04bff"]] as const;

type World = {
  c: CanvasRenderingContext2D;
  count: number;
  /** Somewhere to land, in page coordinates, or nothing if there is no place on the screen. */
  perch: () => Point | undefined;
  hidden: (x: number, y: number) => boolean;
  drew: (x: number, y: number, w: number, h: number) => void;
};

export function makeButterflies({ c, count, perch, hidden, drew }: World) {
  const anywhere = () => ({ x: innerWidth * (0.05 + Math.random() * 0.9), y: scrollY + innerHeight * (0.1 + Math.random() * 0.6) });
  const make = (i: number, x = -30, y = scrollY + innerHeight * (0.2 + Math.random() * 0.4)): Fly => ({ x, y, vx: 0, vy: 0, to: anywhere(), rest: 0, colour: i % wings.length, beat: Math.random() * 9, tired: 3 + Math.random() * 5 });
  const flies = Array.from({ length: count }, (_, i) => make(i, i % 2 ? innerWidth + 30 : -30));

  const leave = (f: Fly) => {
    f.rest = 0;
    f.tired = 3 + Math.random() * 4;
    f.to = anywhere();
  };
  /** More of them, which fly off after a while. */
  const swarm = (n: number) => {
    for (let i = 0; i < n; i++) flies.push(make(i, innerWidth * (0.1 + Math.random() * 0.8), scrollY + innerHeight + 20));
  };

  const step = (t: number, dt: number) => {
    for (let i = flies.length - 1; i >= 0; i--) {
      const f = flies[i]!, y = f.y - scrollY;
      if (y < -innerHeight * 0.4 || y > innerHeight * 1.3) {
        if (i >= count) { flies.splice(i, 1); continue; }
        // The page moved on. It comes in again from the side.
        Object.assign(f, make(f.colour, Math.random() < 0.5 ? -30 : innerWidth + 30));
      }
      f.tired -= dt;
      if (f.rest > 0) {
        f.rest -= dt;
        if (f.rest <= 0) leave(f);
      } else {
        const dx = f.to.x - f.x, dy = f.to.y - f.y, far = Math.hypot(dx, dy) || 1;
        if (i >= count && f.tired < -9) f.to = { x: f.x, y: scrollY - innerHeight };
        else if (far < 9 && f.tired < 0) {
          f.x = f.to.x;
          f.y = f.to.y;
          f.vx = f.vy = 0;
          f.rest = 4 + Math.random() * 6;
        } else if (far < 40 && f.tired >= 0) f.to = anywhere();
        else if (f.tired < 0 && f.tired + dt >= 0) f.to = perch() ?? anywhere();
        if (f.rest <= 0) {
          const pull = far < 90 ? 260 : 170;
          f.vx = (f.vx + ((dx / far) * pull + Math.sin(t * 3.1 + f.beat) * 150) * dt) * Math.exp(-1.7 * dt);
          f.vy = (f.vy + ((dy / far) * pull + Math.sin(t * 5.3 + f.beat * 2) * 260) * dt) * Math.exp(-1.7 * dt);
          f.x += f.vx * dt;
          f.y += f.vy * dt;
        }
      }
      const sy = f.y - scrollY;
      if (hidden(f.x, sy)) continue;
      const open = f.rest > 0 ? 0.35 + 0.6 * Math.abs(Math.sin(t * 1.6 + f.beat)) : 0.2 + 0.8 * Math.abs(Math.sin(t * 13 + f.beat));
      c.save();
      c.globalAlpha = 1;
      c.translate(f.x, sy - (f.rest > 0 ? 6 : 0));
      c.rotate(Math.max(-0.7, Math.min(0.7, f.vx * 0.006)));
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side * open, 1);
        c.fillStyle = wings[f.colour]![0];
        c.beginPath();
        c.ellipse(8, -5, 8.5, 6.5, -0.6, 0, 6.3);
        c.fill();
        c.fillStyle = wings[f.colour]![1];
        c.beginPath();
        c.ellipse(6, 5, 5.5, 5, 0.5, 0, 6.3);
        c.fill();
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(11, -6, 1.8, 0, 6.3);
        c.fill();
        c.restore();
      }
      c.strokeStyle = "#2a1a20";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -5);
      c.lineTo(0, 7);
      c.moveTo(0, -5);
      c.lineTo(-3, -10);
      c.moveTo(0, -5);
      c.lineTo(3, -10);
      c.stroke();
      c.restore();
      drew(f.x - 22, sy - 28, 44, 46);
    }
  };

  const scare = (x: number, y: number) => {
    for (const f of flies) if (f.rest > 0 && Math.hypot(f.x - x, f.y - scrollY - y) < 80) {
      leave(f);
      f.vx = (f.x - x) * 5;
      f.vy = -190;
    }
  };
  return { step, scare, swarm };
}
