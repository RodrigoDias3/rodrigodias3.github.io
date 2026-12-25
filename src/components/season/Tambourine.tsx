import { confetti } from "@/lib/festive/ledge";
import s from "./season.module.css";

/** Shakes on the empty turntable. */
export function Tambourine() {
  return (
    <svg className={s.tambourine} data-only="carnival" data-twinkle="" viewBox="0 0 300 300" aria-hidden="true">
      <circle cx="150" cy="150" r="138" fill="#7a3f16" />
      <circle cx="150" cy="150" r="128" fill="#c97b34" />
      <circle cx="150" cy="150" r="112" fill="#f3e6cc" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="m150 54 17 42-17 32-17-32Z" fill={confetti.carnival[i % 6]} transform={`rotate(${i * 30} 150 150)`} />)}
      <circle cx="150" cy="150" r="104" fill="none" stroke="#a3142a" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <circle cx="150" cy="150" r="15" fill="#ffc21a" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 60 + 30} 150 150)`}>
          <rect x="126" y="9" width="48" height="26" rx="6" fill="#2b1406" />
          <g className={s.jingle} style={{ animationDelay: `${i * -0.05}s` }}>
            <ellipse cx="150" cy="16" rx="24" ry="8" fill="#d9b13c" /><ellipse cx="150" cy="27" rx="24" ry="8" fill="#ffe07a" /><ellipse cx="150" cy="27" rx="7" ry="2.5" fill="#a77c12" />
          </g>
        </g>
      ))}
    </svg>
  );
}
