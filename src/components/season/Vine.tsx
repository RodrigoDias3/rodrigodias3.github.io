import s from "./season.module.css";

const SWAG = 260, LEAVES = 12, COUNT = 13;
const petal = ["#ff9cc2", "#fff", "#ffd95e", "#a98bff"];

/** Leaves and flowers along the top of a dark section, in three groups that sway in turn. */
export function Vine() {
  return (
    <svg className={s.lights} data-only="easter" data-twinkle="" width="100%" height="84" aria-hidden="true">
      <path d={`M0 6${`q${SWAG / 2} 74 ${SWAG} 0`.repeat(COUNT)}`} fill="none" stroke="#2f7d4a" strokeWidth="3" />
      {[0, 1, 2].map((group) => (
        <g key={group} className={s.flags} style={{ animationDelay: `${group * -0.9}s`, animationDuration: "5s" }}>
          {Array.from({ length: COUNT * LEAVES }, (_, i) => i).filter((i) => (i * 7) % 3 === group).map((i) => {
            const f = ((i % LEAVES) + 0.5) / LEAVES, x = Math.floor(i / LEAVES) * SWAG + f * SWAG, y = 6 + 4 * 37 * f * (1 - f);
            const flower = i % 4 === 1, size = 0.8 + ((i * 37) % 5) / 10;
            return (
              <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(1)}) scale(${size})`}>
                <path d="M0 0q-13 3-15 16Q0 17 0 0Z" fill="#54b869" /><path d="M0 0q12 4 12 17Q-2 15 0 0Z" fill="#2f9e55" />
                {flower && <g>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-6.5" rx="5" ry="6.5" fill={petal[((i - 1) / 4) % 4]} transform={`rotate(${a + i * 9})`} />)}<circle r="3.6" fill="#e08a00" /></g>}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
