"use client";
import { useEffect, useState } from "react";
import { finale, newYear } from "@/lib/festive/found";
import { isSeason } from "@/lib/season";
import s from "./season.module.css";

const two = (n: number) => String(n).padStart(2, "0");
/** Fixed when the page opens, so that moving between pages does not start a rehearsal again. */
let midnight: number | undefined;

/** Counts down to midnight where the visitor is, then says the new year. */
export function Countdown() {
  const [left, setLeft] = useState<number>();
  const [year, setYear] = useState(0);

  useEffect(() => {
    if (!isSeason("newyear")) return;
    midnight ??= new URLSearchParams(location.search).has("midnight") ? Date.now() + 10_000 : new Date(newYear(), 0, 1).getTime();
    let before = midnight - Date.now();
    const tick = () => {
      const now = midnight! - Date.now();
      setYear(newYear());
      setLeft(Math.max(0, Math.ceil(now / 1000)));
      if (before > 0 && now <= 0) finale();
      before = now;
      if (now <= 0) clearInterval(timer);
    };
    const timer = setInterval(tick, 250), first = setTimeout(tick);
    return () => {
      clearInterval(timer);
      clearTimeout(first);
    };
  }, []);

  const days = Math.floor((left ?? 0) / 86400);
  return (
    <p className={s.countdown} data-only="newyear">
      {left === undefined ? null : left === 0 ? <><span>Happy</span> <strong>{year}</strong></> : (
        <><span>{year} in</span> <strong>{days > 0 && `${days}d `}{two(Math.floor(left / 3600) % 24)}:{two(Math.floor(left / 60) % 60)}:{two(left % 60)}</strong></>
      )}
    </p>
  );
}
