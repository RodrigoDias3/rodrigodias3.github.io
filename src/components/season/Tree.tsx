"use client";
import { baubles, useBaubles } from "@/lib/festive/found";
import { BaubleArt } from "./BaubleArt";
import s from "./season.module.css";

/** Each tier ends in a waterline, like everything else here. */
const tiers = [
  { top: 262, base: 372, half: 132 },
  { top: 168, base: 286, half: 106 },
  { top: 70, base: 194, half: 76 },
];
const tier = ({ top, base, half }: (typeof tiers)[number]) => {
  const w = half / 2;
  return `M160 ${top}C${160 + half * 0.25} ${top + 50} ${160 + half * 0.6} ${base - 26} ${160 + half} ${base}q${-w / 2} 13 ${-w} 0t${-w} 0t${-w} 0t${-w} 0C${160 - half * 0.6} ${base - 26} ${160 - half * 0.25} ${top + 50} 160 ${top}Z`;
};
const spots = [[132, 146], [196, 232], [102, 250], [222, 330], [128, 336]] as const;
const lamps = [[160, 112], [182, 158], [118, 176], [150, 200], [212, 192], [84, 270], [150, 262], [186, 284], [236, 274], [60, 356], [100, 316], [166, 350], [190, 322], [256, 352], [160, 304]] as const;

export function Tree() {
  const found = useBaubles();
  const done = found.length === baubles.length;
  return (
    <svg className={s.tree} data-only="christmas" data-twinkle="" data-done={done || undefined} viewBox="0 0 320 430" role="img" aria-label={`Christmas tree with ${found.length} of ${baubles.length} baubles${done ? ", all lit" : ""}`}>
      <path d="M144 366h32v44h-32Z" fill="#5a3a22" />
      <path d="M118 402h84l-9 28h-66Z" fill="#d3202e" />
      {tiers.map((t, i) => (
        <g key={t.top}>
          <path d={tier(t)} fill={["#073b2a", "#0a4a35", "#0d5a40"][i]} />
          <path d={`M${160 - t.half} ${t.base}q${t.half / 4} 13 ${t.half / 2} 0t${t.half / 2} 0t${t.half / 2} 0t${t.half / 2} 0`} fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        </g>
      ))}
      <g className={s.lamps}>
        {lamps.map(([x, y], i) => <circle key={x + y * 400} cx={x} cy={y} r="4.2" fill={["#f2cd2e", "#ff5a4f", "#d2ff3a"][i % 3]} style={{ animationDelay: `${(i * 0.37) % 2}s` }} />)}
      </g>
      {baubles.map((b, i) => {
        const [x, y] = spots[i]!;
        return found.includes(b.id) ? (
          <g key={b.id} transform={`translate(${x - 20} ${y - 8})`}><g className={s.hung}><BaubleArt id={b.id} /></g></g>
        ) : (
          <circle key={b.id} cx={x} cy={y + 19} r="15" fill="none" stroke="#edf1e6" strokeOpacity=".65" strokeWidth="1.8" strokeDasharray="4 5" />
        );
      })}
      <path className={s.star} d="M160 22l11.500 24.500 26.900 3.300-19.800 18.500 5.200 26.500L160 81.700l-23.800 13.100 5.200-26.500-19.800-18.500 26.900-3.300Z" />
    </svg>
  );
}

/** Says what the tree still needs, and where to find it. */
export function TreeNote() {
  const found = useBaubles();
  const missing = baubles.filter((b) => !found.includes(b.id));
  return (
    <p className={s.note} data-only="christmas">
      {missing.length === 0 ? "You found all five baubles, so the lights are on. Merry Christmas." : (
        <>
          {found.length ? `The tree still needs ${missing.length === 1 ? "one bauble" : `${missing.length} baubles`}. ` : "The tree needs its five baubles. "}
          {missing.length === 1 ? "Look at the top of " : "One hangs at the top of each: "}
          {missing.map((b, i) => (
            <span key={b.id}>{i > 0 && (i === missing.length - 1 ? " and " : ", ")}<a href={`#${b.id}`}>{b.label}</a></span>
          ))}.
        </>
      )}
    </p>
  );
}
