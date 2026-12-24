type Tick = (time: number, dt: number) => void;

const ticks = new Set<Tick>();
let frame = 0;
let last = 0;

function run(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  for (const tick of ticks) tick(now / 1000, dt);
  frame = ticks.size ? requestAnimationFrame(run) : 0;
}

/** One animation frame loop for the whole site. Returns a function that stops the callback. */
export function onTick(tick: Tick) {
  ticks.add(tick);
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(run);
  }
  return () => void ticks.delete(tick);
}

/** Run a tick only while the element is on screen. */
export function onTickWhileVisible(el: Element, tick: Tick) {
  let stop: (() => void) | undefined;
  const io = new IntersectionObserver(([e]) => {
    stop?.();
    stop = e?.isIntersecting ? onTick(tick) : undefined;
  });
  io.observe(el);
  return () => {
    io.disconnect();
    stop?.();
  };
}

export const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
