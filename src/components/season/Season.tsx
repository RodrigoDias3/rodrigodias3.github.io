"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { baubles, useFound } from "@/lib/christmas/found";
import { isSeason } from "@/lib/season";
import s from "./christmas.module.css";

/** Starts what the current season adds to every page. Out of season the snow is not even downloaded. */
export function Season() {
  const path = usePathname();
  const count = useFound().length;
  const before = useRef<number>(undefined);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!isSeason("christmas")) return;
    let stop: (() => void) | undefined, gone = false;
    void import("@/lib/christmas/snow").then(({ startSnow }) => {
      if (!gone) stop = startSnow();
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [path]);

  useEffect(() => {
    const had = before.current;
    before.current = count;
    if (had === undefined || count <= had || (had === 0 && count > 1)) return;
    const all = count === baubles.length;
    const show = setTimeout(() => setNote(all ? "All five. The tree at the end is lit." : `${count} of ${baubles.length} baubles. The tree is at the end.`));
    const hide = setTimeout(() => setNote(""), 4500);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [count]);

  return <div role="status" className={note ? s.toast : undefined}>{note}</div>;
}
