"use client";
import { baubles, eggs, finale, hatchEgg, useEggs, type Place } from "@/lib/festive/found";
import { EggArt } from "./EggArt";
import { Hanging } from "./Hanging";
import { dropIntoWater } from "./useSwing";
import s from "./season.module.css";

/** Hangs from a branch in blossom. Take it, and a duckling comes up where it fell in. */
export function Egg({ id }: { id: Place }) {
  const found = useEggs();
  const label = baubles.find((b) => b.id === id)!.label;
  const collect = () => {
    hatchEgg(id);
    if (found.length === baubles.length - 1) finale();
  };
  return (
    <>
      <Branch />
      <Hanging season="easter" label={`Take the ${eggs[id].name} egg from ${label}`} found={found.includes(id)} collect={collect} leave={(b) => dropIntoWater(b.firstElementChild!)}>
        <svg viewBox="0 0 40 46" width="40" height="46" aria-hidden="true"><EggArt id={id} /></svg>
      </Hanging>
    </>
  );
}

const blossoms = [[232, 22, 1.1], [205, 41, .9], [176, 30, 1.2], [150, 55, 1], [128, 44, .8], [104, 62, 1.1], [72, 60, .9], [38, 74, 1], [196, 74, .9], [170, 92, 1.1], [120, 86, .7], [14, 70, .7]] as const;

function Branch() {
  return (
    <svg className={s.branch} data-only="easter" viewBox="0 0 260 120" aria-hidden="true">
      <path d="M264 10Q200 26 160 44T14 70M210 28q-18 26-44 64M138 50q-12 20-20 36M92 60Q66 50 48 34" fill="none" stroke="#6b4a3a" strokeWidth="5" strokeLinecap="round" />
      <path d="M264 7Q200 23 160 41" fill="none" stroke="#8a6350" strokeWidth="3" strokeLinecap="round" />
      <g fill="#54b869"><path d="M48 34q-14-2-16-14 14 1 16 14ZM118 86q-2 14-14 18 0-14 14-18ZM88 60q4-14 18-16-2 14-18 16ZM222 24q-2-14 8-20 6 12-8 20Z" /></g>
      {blossoms.map(([x, y, size], i) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${i * 31}) scale(${size})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-7" rx="5.5" ry="7" fill={i % 3 ? "#ffd3e2" : "#fff"} transform={`rotate(${a})`} />)}
          <circle r="3.4" fill="#e2447c" />
        </g>
      ))}
    </svg>
  );
}
