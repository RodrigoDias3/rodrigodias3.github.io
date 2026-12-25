"use client";
import { baubles, collectBauble, useBaubles, type Place } from "@/lib/festive/found";
import { BaubleArt } from "./BaubleArt";
import { Hanging } from "./Hanging";
import { dropIntoWater } from "./useSwing";

/** Take it and it drops into the water. */
export function Bauble({ id }: { id: Place }) {
  const label = baubles.find((b) => b.id === id)!.label;
  return (
    <Hanging season="christmas" label={`Take the bauble from ${label} for the tree`} found={useBaubles().includes(id)} collect={() => collectBauble(id)} leave={(b) => dropIntoWater(b.firstElementChild!)}>
      <svg viewBox="0 0 40 46" width="40" height="46" aria-hidden="true"><BaubleArt id={id} /></svg>
    </Hanging>
  );
}
