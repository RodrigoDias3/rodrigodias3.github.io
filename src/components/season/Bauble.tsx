"use client";
import { useRef, useState } from "react";
import { baubles, collectBauble, useBaubles, type Place } from "@/lib/festive/found";
import { prefersStill } from "@/lib/ticker";
import { BaubleArt } from "./BaubleArt";
import { dropIntoWater, useSwing } from "./useSwing";
import s from "./season.module.css";

/** Hangs from the top of a section and swings as the page moves. Take it and it drops into the water. */
export function Bauble({ id }: { id: Place }) {
  const ref = useRef<HTMLDivElement>(null);
  const found = useBaubles().includes(id);
  const [falling, setFalling] = useState(false);
  const label = baubles.find((b) => b.id === id)!.label;
  useSwing(ref, "christmas");

  const take = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersStill()) return collectBauble(id);
    setFalling(true);
    void dropIntoWater(e.currentTarget.firstElementChild!).then(() => collectBauble(id));
  };

  return (
    <div ref={ref} className={s.bauble} data-only="christmas" data-taken={found || falling || undefined}>
      <span className={s.thread} />
      {!found && (
        <button type="button" onClick={take} disabled={falling} aria-label={`Take the bauble from ${label} for the tree`}>
          <svg viewBox="0 0 40 46" width="40" height="46" aria-hidden="true"><BaubleArt id={id} /></svg>
        </button>
      )}
    </div>
  );
}
