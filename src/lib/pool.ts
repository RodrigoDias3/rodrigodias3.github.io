/**
 * Where the water is right now, in viewport pixels. Every section with open water
 * writes to it and the ball reads it, so one ball can leave the hero, ride the
 * navigation and arrive at the goal on one surface.
 */
type Water = {
  /** Height of the surface at x, or null while this water is off screen. */
  level: (x: number, t: number) => number | null;
  /** Push the surface at x (0 to 1 across the screen). */
  splash?: (x: number, force: number) => void;
  /** Radius of the ball on this water. */
  ball: number;
  /** Keeps the ball out of somebody's way: takes where it wants to be, returns where it may be. */
  steer?: (x: number, r: number) => number;
};

export type Shot = "goal" | "bar" | "over";
/** The goal in the contact section, as seen from the side: the mouth opens to the left. */
type Game = {
  /** Null while the goal is off screen. */
  box: () => { mouth: number; back: number; top: number } | null;
  /** Where the ball waits for a throw. */
  spot: () => number;
  /** Called with nothing when a new throw starts. */
  onShot: (shot?: Shot) => void;
};

const waters = new Map<string, Water>();
export const pool = {
  /** Where the ball rests in the hero, 0 to 1 across the screen. */
  heroBallX: 0.13,
  game: undefined as Game | undefined,
  /** Throws the ball at the goal. Set by the ball. */
  shoot: undefined as (() => void) | undefined,
  set: (id: string, water: Water) => void waters.set(id, water),
  remove: (id: string) => void waters.delete(id),
  /** The highest water at x, or null if only the navigation has water. */
  top(x: number, t: number) {
    let best: { y: number; water: Water } | null = null;
    for (const water of waters.values()) {
      const y = water.level(x, t);
      if (y !== null && (!best || y < best.y)) best = { y, water };
    }
    return best;
  },
};
