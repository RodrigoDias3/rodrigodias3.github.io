"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isSeason } from "@/lib/season";

/** Starts what the current season adds to every page. Out of season nothing is downloaded. */
export function Season() {
  const path = usePathname();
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
  return null;
}
