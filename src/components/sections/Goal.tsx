import s from "./contact.module.css";

type P = readonly [number, number];
const WATER = 220;
/* The goal seen from its left: the mouth runs from the far post to the near one. */
const far: P = [18, 44], near: P = [128, 12], nearBack: P = [366, 46], farBack: P = [246, 68];
const mix = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const down = ([x]: P): P => [x, WATER];

/** Threads of one side of the net, between four corners. */
const net = (a: P, b: P, c: P, d: P, across: number, along: number) => {
  let path = "";
  for (let i = 0; i <= across; i++) path += `M${mix(a, b, i / across)}L${mix(d, c, i / across)}`;
  for (let i = 0; i <= along; i++) path += `M${mix(a, d, i / along)}L${mix(b, c, i / along)}`;
  return path;
};

/** Where the goal is inside its drawing, as shares of its width and height. */
export const goalShape = { width: 380, height: WATER, mouth: 73 / 380, back: 350 / 380, top: 30 / WATER };

export function Goal() {
  return (
    <svg className={s.goal} viewBox={`0 0 ${goalShape.width} ${WATER}`} aria-hidden="true" data-goal="">
      <g className={s.net}>
        <path d={net(far, farBack, down(farBack), down(far), 11, 9)} opacity=".4" />
        <path d={net(farBack, nearBack, down(nearBack), down(farBack), 7, 9)} opacity=".4" />
        <path d={net(far, near, nearBack, farBack, 7, 11)} opacity=".6" />
        <path d={net(near, nearBack, down(nearBack), down(near), 12, 10)} opacity=".75" />
      </g>
      <path className={s.back} d={`M${farBack}V${WATER}M${nearBack}V${WATER}M${far}L${farBack}L${nearBack}L${near}`} />
      <path className={s.posts} d={`M${far[0]} ${WATER}L${far}L${near}V${WATER}`} />
    </svg>
  );
}
