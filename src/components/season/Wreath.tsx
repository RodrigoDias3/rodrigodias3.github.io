import s from "./christmas.module.css";

const leaves = Array.from({ length: 54 }, (_, i) => ({ turn: (i * 360) / 54, out: [0, 9, -8][i % 3]!, lean: [28, -20, 62][i % 3]!, fill: ["#0d5a40", "#0a4a35", "#17805a"][i % 3] }));

/** Hangs on the turntable until somebody picks a record. */
export function Wreath() {
  return (
    <svg className={s.wreath} data-only="christmas" viewBox="0 0 300 300" aria-hidden="true">
      {leaves.map((l) => <ellipse key={l.turn} cx="150" cy={34 - l.out} rx="8" ry="23" fill={l.fill} transform={`rotate(${l.turn.toFixed(1)} 150 150) rotate(${l.lean} 150 ${34 - l.out})`} />)}
      {[20, 24.5, 95, 140, 144.5, 215, 262, 266.5, 325].map((a) => <circle key={a} cx="150" cy="35" r="5.5" fill="#d3202e" transform={`rotate(${a} 150 150)`} />)}
      <path d="M150 262c-18-26-52-22-50-2s34 20 50 4c16 16 48 16 50-4s-32-24-50 2Zm-6 6-22 28 16-4 12-20 12 20 16 4-22-28Z" fill="#d3202e" />
      <circle cx="150" cy="265" r="8" fill="#a51522" />
    </svg>
  );
}
