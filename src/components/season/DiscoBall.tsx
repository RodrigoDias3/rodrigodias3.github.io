import s from "./season.module.css";

const shades = ["#eef3f1", "#9db3a9", "#5f7f78", "#c9d8d3", "#d2ff3a", "#7fa79c", "#5cc8ff"];
/** Rows of mirrors on a sphere: narrower towards the edge, flatter towards the poles. */
const mirrors = Array.from({ length: 15 }, (_, row) => {
  const top = Math.sin(((row - 7.5) / 15) * Math.PI) * 140, end = Math.sin(((row - 6.5) / 15) * Math.PI) * 140;
  const half = Math.sqrt(Math.max(0, 140 ** 2 - Math.min(top * top, end * end))), n = 18;
  return Array.from({ length: n }, (_, i) => {
    const a = Math.sin((i / n - 0.5) * Math.PI) * half, b = Math.sin(((i + 1) / n - 0.5) * Math.PI) * half;
    return { x: 150 + a, y: 150 + top, w: b - a - 1.5, h: end - top - 1.5, shade: (row * 5 + i * i * 3 + i) % shades.length, group: (row * 2 + i) % 3 };
  });
}).flat();

/** Turns above the empty turntable, and throws its light on the wall. */
export function DiscoBall() {
  return (
    <div className={s.disco} data-only="newyear" data-twinkle="" aria-hidden="true">
      <svg className={s.spots} viewBox="0 0 600 600">
        {Array.from({ length: 30 }, (_, i) => {
          const a = i * 2.4, r = 165 + ((i * 53) % 130);
          return <ellipse key={i} cx={(300 + Math.cos(a) * r).toFixed(1)} cy={(300 + Math.sin(a) * r).toFixed(1)} rx={5 + (i % 4)} ry={9 + (i % 5)} fill={["#edf1e6", "#d2ff3a", "#5cc8ff"][i % 3]} transform={`rotate(${((a * 180) / Math.PI).toFixed(0)} ${(300 + Math.cos(a) * r).toFixed(1)} ${(300 + Math.sin(a) * r).toFixed(1)})`} />;
        })}
      </svg>
      <svg className={s.mirrors} viewBox="0 0 300 300">
        <path d="M150 12V-60" stroke="#9db3a9" strokeWidth="3" />
        <circle cx="150" cy="150" r="141" fill="#17302a" />
        <clipPath id="disco"><circle cx="150" cy="150" r="140" /></clipPath>
        <g clipPath="url(#disco)">{[0, 1, 2].map((group) => (
          <g key={group} className={s.bulb} style={{ animationDelay: `${group * -1.33}s` }}>
            {mirrors.filter((m) => m.group === group && m.w > 1 && m.h > 1).map((m) => <rect key={`${m.x.toFixed(1)} ${m.y.toFixed(1)}`} x={m.x.toFixed(1)} y={m.y.toFixed(1)} width={m.w.toFixed(1)} height={m.h.toFixed(1)} rx="1" fill={shades[m.shade]} />)}
          </g>
        ))}</g>
      </svg>
    </div>
  );
}
