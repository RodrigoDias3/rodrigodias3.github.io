import s from "./season.module.css";

/** Turns on the empty turntable, slowly, like a record. */
export function Daisy() {
  const row = (n: number, long: number, wide: number, colour: string, by: number) =>
    Array.from({ length: n }, (_, i) => <path key={`${colour}${i}`} d={`M150 150q${-wide} ${-long * 0.5} 0 ${-long} ${wide} ${long * 0.5} 0 ${long}`} fill={colour} stroke="#0a16131f" transform={`rotate(${(i * 360) / n + by} 150 150)`} />);
  return (
    <svg className={s.daisy} data-only="easter" data-twinkle="" viewBox="0 0 300 300" aria-hidden="true">
      {row(16, 146, 30, "#ffb3cf", 11)}
      {row(16, 134, 27, "#ffe3ec", 0)}
      {row(12, 92, 22, "#fff", 8)}
      <circle cx="150" cy="150" r="34" fill="#ffc21a" />
      {Array.from({ length: 34 }, (_, i) => { const r = 5.1 * Math.sqrt(i), a = i * 2.4; return <circle key={i} cx={(150 + Math.cos(a) * r).toFixed(1)} cy={(150 + Math.sin(a) * r).toFixed(1)} r="2.2" fill="#e08a00" />; })}
    </svg>
  );
}
