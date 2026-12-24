/**
 * The water. One line of springs, each pulled back to rest and tugged by its
 * neighbours, which is enough for ripples to travel, cross and die down.
 * The hero, the navigation, the photographs and the section edges all use it.
 */
export class Surface {
  readonly y: Float32Array;
  private readonly v: Float32Array;
  private carry = 0;

  constructor(
    readonly n: number,
    private readonly tension = 0.018,
    private readonly damping = 0.018,
    private readonly spread = 0.24,
  ) {
    this.y = new Float32Array(n);
    this.v = new Float32Array(n);
  }

  /** Push the surface at x (0 to 1). Positive force pushes it down. */
  disturb(x: number, force: number, radius = 2) {
    const c = Math.round(x * (this.n - 1));
    for (let i = -radius; i <= radius; i++) {
      const k = c + i;
      if (k < 0 || k >= this.n) continue;
      const v = (this.v[k] ?? 0) + force * (1 - Math.abs(i) / (radius + 1));
      this.v[k] = Math.max(-9, Math.min(9, v));
    }
  }

  /** Advance by dt seconds, in fixed steps so every screen refresh rate looks the same. */
  step(dt: number) {
    this.carry = Math.min(this.carry + dt, 0.05);
    while (this.carry >= 1 / 120) {
      this.tick();
      this.carry -= 1 / 120;
    }
  }

  private tick() {
    const { y, v, n } = this;
    for (let i = 0; i < n; i++) {
      const here = y[i]!;
      const left = i > 0 ? y[i - 1]! : here;
      const right = i < n - 1 ? y[i + 1]! : here;
      v[i] = (v[i]! + (left + right - 2 * here) * this.spread - here * this.tension) * (1 - this.damping);
    }
    for (let i = 0; i < n; i++) y[i] = y[i]! + v[i]!;
  }

  /** Height at x (0 to 1), in pixels. Positive is lower on the screen. */
  at(x: number) {
    const p = Math.max(0, Math.min(1, x)) * (this.n - 1);
    const i = Math.floor(p);
    const a = this.y[i]!;
    return a + ((this.y[Math.min(i + 1, this.n - 1)] ?? a) - a) * (p - i);
  }

  /** True when nothing visible is moving, so the drawing loop can stop. */
  get calm() {
    for (let i = 0; i < this.n; i++) if (Math.abs(this.y[i]!) > 0.05 || Math.abs(this.v[i]!) > 0.05) return false;
    return true;
  }
}

/** The slow swell that is always there, in pixels. x in pixels, t in seconds. */
export const swell = (x: number, t: number, size: number) =>
  size * (Math.sin(x * 0.0061 + t * 0.9) * 0.6 + Math.sin(x * 0.0137 - t * 1.3) * 0.4);
