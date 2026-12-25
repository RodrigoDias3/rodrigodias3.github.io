/**
 * Where the water is right now, in viewport pixels. The hero and the contact
 * section write to it and the ball in the navigation reads it, so the ball can
 * leave the hero, ride the navigation and arrive at the end on one surface.
 */
type Level = (x: number, t: number) => number | null;

const levels = new Map<string, Level>();
export const pool = {
  /** Where the ball rests in the hero, 0 to 1 across the viewport. */
  heroBallX: 0.5,
  /** Where the ball is now, in pixels. Set by the navigation. */
  ballX: 0,
  /** 1 at the top of the page, 0 once the hero has drained. */
  hero: 0,
  /** Top of the hero on the screen, in pixels. It stays in place for a while, then scrolls away. */
  heroTop: 0,
  /** Makes a splash in the hero. Set by the hero while it is running. */
  splash: undefined as ((x: number, force: number) => void) | undefined,
  /** Something fell into the navigation at x, 0 to 1. Set by the navigation. */
  drop: undefined as ((x: number) => void) | undefined,
  set: (id: string, level: Level) => void levels.set(id, level),
  remove: (id: string) => void levels.delete(id),
  /** The highest water at x, or null if only the navigation has water. */
  top(x: number, t: number) {
    let best: number | null = null;
    for (const level of levels.values()) {
      const y = level(x, t);
      if (y !== null && (best === null || y < best)) best = y;
    }
    return best;
  },
};
