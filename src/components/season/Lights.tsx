import s from "./christmas.module.css";

const SWAG = 240, BULBS = 6, COUNT = 14;
const colours = ["#ff5a4f", "#f2cd2e", "#d2ff3a", "#5cc8ff"];

/** A string of lights along the top of a dark section. Wider screens simply show more of it. */
export function Lights() {
  const cord = `M0 6${`q${SWAG / 2} 74 ${SWAG} 0`.repeat(COUNT)}`;
  return (
    <svg className={s.lights} data-only="christmas" width="100%" height="74" aria-hidden="true">
      <path d={cord} fill="none" stroke="#4b6a5f" strokeWidth="2" />
      {Array.from({ length: COUNT * BULBS }, (_, i) => {
        const f = ((i % BULBS) + 0.5) / BULBS;
        const x = Math.floor(i / BULBS) * SWAG + f * SWAG, y = 6 + 4 * 37 * f * (1 - f), c = colours[i % colours.length];
        return (
          <g key={i} transform={`translate(${x} ${y.toFixed(1)}) rotate(${((f - 0.5) * -34).toFixed(0)})`}>
            <rect x="-3" y="-1" width="6" height="6" rx="1" fill="#4b6a5f" />
            <g className={s.bulb} style={{ animationDelay: `${((i * 7) % 10) * -0.4}s` }}>
              <ellipse cy="12" rx="17" ry="19" fill={c} opacity=".16" />
              <path d="M-4.5 5h9c2 5 0 11-4.5 15-4.5-4-6.5-10-4.5-15Z" fill={c} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
