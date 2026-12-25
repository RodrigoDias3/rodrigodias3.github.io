import type { Season } from "@/content/seasons";
import s from "./season.module.css";

type LitSeason = Extract<Season, "christmas" | "newyear">;
const SWAG = 240, BULBS = 6, COUNT = 14;
const palettes: Record<LitSeason, readonly string[]> = {
  christmas: ["#ff5a4f", "#f2cd2e", "#d2ff3a", "#5cc8ff"],
  newyear: ["#f2cd2e", "#fff6d6", "#ffb84d"],
};

/** A string of lights along the top of a dark section. Wider screens simply show more of it. */
export function Lights({ season }: { season: LitSeason }) {
  const colours = palettes[season];
  const cord = `M0 6${`q${SWAG / 2} 74 ${SWAG} 0`.repeat(COUNT)}`;
  return (
    <svg className={s.lights} data-only={season} data-twinkle="" width="100%" height="74" aria-hidden="true">
      <path d={cord} fill="none" stroke="#4b6a5f" strokeWidth="2" />
      {/* Three groups that glow in turn, instead of every bulb by itself: far less for the browser to do. */}
      {[0, 1, 2].map((group) => (
        <g key={group} className={s.bulb} style={{ animationDelay: `${group * -1.33}s` }}>
          {Array.from({ length: COUNT * BULBS }, (_, i) => i).filter((i) => (i * 7) % 3 === group).map((i) => {
        const f = ((i % BULBS) + 0.5) / BULBS;
        const x = Math.floor(i / BULBS) * SWAG + f * SWAG, y = 6 + 4 * 37 * f * (1 - f), c = colours[i % colours.length];
        return (
          <g key={i} transform={`translate(${x} ${y.toFixed(1)}) rotate(${((f - 0.5) * -34).toFixed(0)})`}>
            <rect x="-3" y="-1" width="6" height="6" rx="1" fill="#4b6a5f" />
            <g>
              <ellipse cy="12" rx="17" ry="19" fill={c} opacity=".16" />
              <path d="M-4.5 5h9c2 5 0 11-4.5 15-4.5-4-6.5-10-4.5-15Z" fill={c} />
            </g>
          </g>
        );
          })}
        </g>
      ))}
    </svg>
  );
}
