"use client";
import { baubles, masks, parade, useMasks, wearMask, type Place } from "@/lib/festive/found";
import { Hanging } from "./Hanging";
import { MaskArt } from "./MaskArt";
import { flyToBall } from "./useSwing";

/** Take it and it lands on the ball. The fifth calls the parade. */
export function Mask({ id }: { id: Place }) {
  const found = useMasks();
  const label = baubles.find((b) => b.id === id)!.label;
  const collect = () => {
    wearMask(id);
    if (found.length === baubles.length - 1) parade();
  };
  return (
    <Hanging season="carnival" label={`Take the ${masks[id]} mask from ${label}`} found={found.includes(id)} collect={collect} leave={(b) => flyToBall(b.firstElementChild!)}>
      <MaskArt id={id} size={44} />
    </Hanging>
  );
}
