"use client";
import { useState } from "react";

/** Moving snow must be possible to stop. What has already settled stays. */
export function SnowSwitch() {
  const [off, setOff] = useState(false);
  const flip = () => {
    document.documentElement.dataset.snow = off ? "on" : "off";
    setOff(!off);
  };
  return <button type="button" onClick={flip}>{off ? "Let it snow" : "Stop the snow"}</button>;
}
