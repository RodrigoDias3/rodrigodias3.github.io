"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { onTick, prefersStill } from "@/lib/ticker";

/** Site-wide motion: smooth wheel scrolling and the reveal of anything marked data-rise or data-lines. */
export function Motion() {
  const path = usePathname();

  useEffect(() => {
    if (prefersStill() || !matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.12 });
    const stop = onTick((t) => lenis.raf(t * 1000));
    return () => {
      stop();
      lenis.destroy();
    };
  }, [path]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-rise]:not([data-in]), [data-lines]:not([data-in])").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  // Arriving on a #section from outside: the fonts change the height above it, so land again.
  useEffect(() => {
    const id = location.hash.slice(1), at = scrollY;
    if (!id) return;
    document.fonts.ready.then(() => {
      if (Math.abs(scrollY - at) < 400) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    });
  }, []);

  return null;
}
