"use client";
import { useState } from "react";
import type { Season } from "@/content/seasons";

const words: Record<Season, readonly [stop: string, start: string]> = {
  christmas: ["Stop the snow", "Let it snow"],
  carnival: ["Stop the streamers", "Throw the streamers"],
  easter: ["Stop the petals", "Let the petals fall"],
  newyear: ["Stop the fireworks", "Start the fireworks"],
};

/** What moves by itself must be possible to stop. What has already settled stays. */
export function StopSwitch({ season }: { season: Season }) {
  const [off, setOff] = useState(false);
  const flip = () => {
    document.documentElement.dataset.falling = off ? "on" : "off";
    setOff(!off);
  };
  return <button type="button" onClick={flip}>{words[season][off ? 1 : 0]}</button>;
}
