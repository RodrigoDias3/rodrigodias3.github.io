import { useId } from "react";
import { baubles, type BaubleId } from "@/lib/christmas/found";

const marks: Record<BaubleId, React.ReactNode> = {
  about: <path d="M3 25q8.5-6 17 0t17 0v5q-8.5 6-17 0t-17 0Z" fill="#fff" />,
  work: <path d="M4 20h32M3 26h34M4 32h32" stroke="#0a1613" strokeWidth="2.2" />,
  journey: <g fill="#d2ff3a"><circle cx="10" cy="22" r="2" /><circle cx="20" cy="19" r="2" /><circle cx="30" cy="22" r="2" /><circle cx="14" cy="31" r="2" /><circle cx="26" cy="31" r="2" /></g>,
  tools: <path d="M20 14v24M9.6 20l20.8 12M9.6 32l20.8-12" stroke="#d3202e" strokeWidth="2.2" strokeLinecap="round" />,
  beyond: <path d="M3 24q4.25-5 8.5 0t8.5 0 8.5 0 8.5 0M4 31q4-5 8 0t8 0 8 0 8 0" stroke="#fff" strokeWidth="2.2" fill="none" />,
};

/** One bauble in a 40 by 46 box, hanging from the middle of the top. */
export function BaubleArt({ id }: { id: BaubleId }) {
  const clip = useId();
  return (
    <g>
      <path d="M17 5.500a3 3 0 1 1 6 0v3h-6Z" fill="none" stroke="#c9a227" strokeWidth="1.5" />
      <rect x="15.5" y="6.5" width="9" height="4.5" rx="1" fill="#c9a227" />
      <circle cx="20" cy="27" r="17" fill={baubles.find((b) => b.id === id)!.colour} />
      <clipPath id={clip}><circle cx="20" cy="27" r="17" /></clipPath>
      <g clipPath={`url(#${clip})`}>{marks[id]}</g>
      <path d="M8.5 23a12.5 12.5 0 0 1 7-8" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}
