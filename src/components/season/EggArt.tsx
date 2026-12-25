import { useId } from "react";
import { eggs, type Place } from "@/lib/festive/found";

const shell = "M20 3C29 3 36 17 36 28A16 16 0 0 1 4 28C4 17 11 3 20 3Z";
const paint: Record<Place, React.ReactNode> = {
  about: <><path d="M0 14h40v5H0ZM0 34h40v4H0Z" fill="#fff" /><path d="m0 29 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6" fill="none" stroke="#ffe07a" strokeWidth="2.6" /></>,
  work: <g fill="#ff6a4d"><circle cx="20" cy="12" r="2.6" /><circle cx="11" cy="20" r="2.6" /><circle cx="29" cy="20" r="2.6" /><circle cx="20" cy="26" r="2.6" /><circle cx="9" cy="31" r="2.6" /><circle cx="31" cy="31" r="2.6" /><circle cx="20" cy="39" r="2.6" /></g>,
  journey: <path d="M-2 14q5.5-6 11 0t11 0 11 0 11 0M-2 24q5.5-6 11 0t11 0 11 0 11 0M-2 34q5.5-6 11 0t11 0 11 0 11 0" fill="none" stroke="#fff" strokeWidth="2.8" />,
  tools: <><path d="M0 20h40v13H0Z" fill="#d2ff3a" /><path d="m7 26.5 4-4 4 4-4 4Zm9 0 4-4 4 4-4 4Zm9 0 4-4 4 4-4 4Z" fill="#0b6b3b" /></>,
  beyond: <><path d="M20 15v22M10.5 20.5l19 11M10.5 31.5l19-11" stroke="#ffd3e2" strokeWidth="5" strokeLinecap="round" /><circle cx="20" cy="26" r="4" fill="#ffc21a" /></>,
};

/** One painted egg in a 40 by 46 box. */
export function EggArt({ id }: { id: Place }) {
  const clip = useId();
  return (
    <g>
      <clipPath id={clip}><path d={shell} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d={shell} fill={eggs[id].colour} />
        {paint[id]}
        <path d="M36 28A16 16 0 0 1 4 28q0-4 1-8 4 17 17 17 11 0 13-14 1 2 1 5Z" fill="#0a1613" opacity=".16" />
      </g>
      <ellipse cx="13.5" cy="15" rx="2.4" ry="5" fill="#fff" opacity=".55" transform="rotate(22 13.5 15)" />
    </g>
  );
}
