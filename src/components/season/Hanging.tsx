"use client";
import { useRef, useState, type ReactNode } from "react";
import type { Season } from "@/content/seasons";
import { prefersStill } from "@/lib/ticker";
import { useSwing } from "./useSwing";
import s from "./season.module.css";

type Props = {
  season: Season;
  label: string;
  found: boolean;
  /** Moves the pictures inside the button to where they belong. */
  leave: (button: HTMLButtonElement) => Promise<unknown>;
  collect: () => void;
  className?: string;
  children: ReactNode;
};

/** Hangs from the top of a section and swings as the page moves, until somebody takes it. */
export function Hanging({ season, label, found, leave, collect, className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  useSwing(ref, season);

  const take = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersStill()) return collect();
    setLeaving(true);
    void leave(e.currentTarget).then(collect);
  };

  return (
    <div ref={ref} className={s.bauble} data-only={season} data-taken={found || leaving || undefined}>
      <span className={s.thread} />
      {!found && <button type="button" className={className} onClick={take} disabled={leaving} aria-label={label}>{children}</button>}
    </div>
  );
}
