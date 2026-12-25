"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { seasons } from "@/content/seasons";
import { baubles, raisins, useBaubles, useBunches, useEggs, useMasks } from "@/lib/festive/found";
import { isSeason } from "@/lib/season";
import { Ducklings } from "./Ducklings";
import { Parade } from "./Parade";
import s from "./season.module.css";

/** Starts what the current season adds to every page. Out of season the rest is not even downloaded. */
export function Season() {
  const path = usePathname();
  const hung = useBaubles().length, eaten = raisins(useBunches()), masked = useMasks().length, hatched = useEggs().length;

  useEffect(() => {
    const now = seasons.find(({ id }) => isSeason(id));
    if (!now) return;
    let stop: (() => void) | undefined, gone = false;
    void import("@/lib/festive/sky").then(({ startSky }) => {
      if (!gone) stop = startSky(now.id);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [path]);

  return (
    <>
      <Note count={hung} text={hung === baubles.length ? "All five. The tree at the end is lit." : `${hung} of ${baubles.length} baubles. The tree is at the end.`} />
      <Note count={eaten} text={eaten === 12 ? "All twelve. The clock at the end is about to strike." : `${eaten} of 12 raisins. The clock is at the end.`} />
      <Note count={masked} text={masked === baubles.length ? "That is all five masks." : `${masked} of ${baubles.length} masks. The ball looks good in it.`} />
      <Note count={hatched} text={hatched === baubles.length ? "All five ducklings, and every colour for the egg at the end." : `A duckling, and a colour for the egg at the end. ${baubles.length - hatched} to go.`} />
      <Parade />
      <Ducklings />
    </>
  );
}

/** Shows the text for a moment each time the count goes up, but not when it is first read. */
function Note({ count, text }: { count: number; text: string }) {
  const before = useRef<number>(undefined);
  const settled = useRef(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    const t = setTimeout(() => (settled.current = true), 400);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const had = before.current;
    before.current = count;
    if (had === undefined || count <= had || !settled.current) return;
    const show = setTimeout(() => setNote(text));
    const hide = setTimeout(() => setNote(""), 4500);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [count, text]);
  return <div role="status" className={note ? s.toast : undefined}>{note}</div>;
}
