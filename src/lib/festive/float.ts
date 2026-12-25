import { pool } from "@/lib/pool";
import { swell } from "@/lib/surface";

/** Height of the water something on it floats at: the menu, or whatever water stands above it. */
export function waterline(menu: number, room = -Infinity) {
  return (x: number, t: number) => {
    const top = pool.top(x, t) ?? Infinity;
    // Where the water fills the screen its line can be too high up for what floats on it.
    return Math.min(innerHeight - menu + swell(x, t, 4), top < room ? Infinity : top);
  };
}
export const menuHeight = () => document.querySelector<HTMLElement>("nav[aria-label=Main]")!.offsetHeight;
