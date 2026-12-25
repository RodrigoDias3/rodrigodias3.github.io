"use client";
import { useRef, useState } from "react";
import { baubles, bunches, collectBunch, useBunches, type Place } from "@/lib/festive/found";
import { prefersStill } from "@/lib/ticker";
import { dropIntoWater, useSwing } from "./useSwing";
import s from "./season.module.css";

export const Raisin = () => (
  <>
    <path d="M8.5 1.6c2.2-1 3.6.3 5 .9 2 .8 2.3 2.9 3 4.7 1.3 1.7.6 3.6.9 5.5.2 2.3-1 3.7-1.7 5.5-.6 2-2.4 2.7-3.9 3.7-1.8 1-3.4.1-5-.5-2-.6-2.5-2.5-3.5-4-1.2-1.8-.7-3.7-.9-5.6-.3-2.2.8-3.7 1.5-5.5.7-2 2.5-3.2 4.6-4.700Z" fill="#8a4a63" />
    <path d="M7 5.500c2 1.5.4 3.3 1.7 4.800s-.9 3.2.5 5 .3 2.6.9 4M12.5 4c-1.5 2 .9 3 .1 5.200s1.7 2.8.7 5.2.2 2.3-.5 4M4.6 11c1.3 1 .6 2.6 1.7 3.800M15.7 9.500c-1 .9-.2 2.2-1 3.3" fill="none" stroke="#4b2034" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M5 8q.6-2 1.7-3M10 3.300q1.5-.5 2.6.3M10.3 8.500q-.7 1.7.2 3M7 16.500q.3 1 1 1.700M15 6q.6 1 .7 2" fill="none" stroke="#d9a0b4" strokeWidth="1.1" strokeLinecap="round" />
  </>
);

/** A bunch of raisins for midnight. Take it and they fall into the water one after another. */
export function Raisins({ id }: { id: Place }) {
  const ref = useRef<HTMLDivElement>(null);
  const found = useBunches().includes(id);
  const [falling, setFalling] = useState(false);
  const label = baubles.find((b) => b.id === id)!.label;
  useSwing(ref, "newyear");

  const take = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersStill()) return collectBunch(id);
    setFalling(true);
    const each = [...e.currentTarget.children].map((art, i) => dropIntoWater(art, i * 170));
    void Promise.all(each).then(() => collectBunch(id));
  };

  return (
    <div ref={ref} className={s.bauble} data-only="newyear" data-taken={found || falling || undefined}>
      <span className={s.thread} />
      {!found && (
        <button type="button" className={s.bunch} onClick={take} disabled={falling} aria-label={`Take ${bunches[id]} raisins from ${label} for the clock`}>
          {Array.from({ length: bunches[id] }, (_, i) => <svg key={i} viewBox="0 0 20 24" width="20" height="24" aria-hidden="true"><Raisin /></svg>)}
        </button>
      )}
    </div>
  );
}
