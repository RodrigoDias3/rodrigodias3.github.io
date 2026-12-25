import s from "./season.module.css";

/** Worn by the ball at Easter. One of them twitches. */
export function BunnyEars() {
  return (
    <svg viewBox="0 0 48 40" width="42" height="35" overflow="visible">
      <g><path d="M20 38Q6 22 10 4q2-8 8-2 8 12 8 34Z" fill="#fff" /><path d="M20 34Q11 20 13 7q1-4 4-1 5 10 6 27Z" fill="#ffb3cf" /></g>
      <g className={s.ear}><path d="M27 38q-3-20 6-34 6-7 9 1 3 16-9 33Z" fill="#f4f1ea" /><path d="M29.5 34Q28 20 35 8q3-4 4.5 1 1 12-7 25Z" fill="#ff9cc2" /></g>
    </svg>
  );
}
