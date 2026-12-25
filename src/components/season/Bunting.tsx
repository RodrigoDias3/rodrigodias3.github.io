import { confetti } from "@/lib/festive/ledge";
import s from "./season.module.css";

const SWAG = 280, FLAGS = 8, COUNT = 12;

/** Paper flags along the top of a dark section, in three groups that flutter in turn. */
export function Bunting() {
  return (
    <svg className={s.lights} data-only="carnival" data-twinkle="" width="100%" height="92" aria-hidden="true">
      {[0, 1, 2].map((group) => (
        <g key={group} className={s.flags} style={{ animationDelay: `${group * -0.9}s` }}>
          {Array.from({ length: COUNT * FLAGS }, (_, i) => i).filter((i) => (i * 5) % 3 === group).map((i) => {
            const f = ((i % FLAGS) + 0.5) / FLAGS, x = Math.floor(i / FLAGS) * SWAG + f * SWAG, y = 6 + 4 * 30 * f * (1 - f);
            const colour = confetti.carnival[(i * 5 + Math.floor(i / FLAGS)) % 6];
            return (
              <g key={i} transform={`translate(${x} ${y.toFixed(1)}) rotate(${((0.5 - f) * 44).toFixed(0)})`}>
                <path d="M-14-1h28L0 36Z" fill={colour} />
                {i % 3 === 1 ? <circle cy="9" r="4.5" fill="#fff" opacity=".85" /> : i % 3 === 2 && <path d="M-9.5 11h19l-2.6 6h-13.8Z" fill="#fff" opacity=".85" />}
              </g>
            );
          })}
        </g>
      ))}
      <path d={`M0 6${`q${SWAG / 2} 60 ${SWAG} 0`.repeat(COUNT)}`} fill="none" stroke="#edf1e6" strokeWidth="2" />
    </svg>
  );
}
