"use client";
import { useEffect, useRef, useState } from "react";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";
import s from "./validator.module.css";

/** Processor events, full release. Delivered = accepted + rejected + repeated. */
const delivered = 5_232_250, accepted = 5_191_134, rejected = 19_148, repeated = 21_968;
const DOTS = Math.round(delivered / 1000), REJECTED = Math.round(rejected / 1000), REPEATED = Math.round(repeated / 1000);
const n = (v: number) => v.toLocaleString("en-GB");

/** Which dots fail. Spread evenly by a fixed step, so every visit shows the same picture. */
const faults = new Map<number, number>();
for (let i = 0; faults.size < REJECTED + REPEATED; i++) faults.set((i * 1597 + 311) % DOTS, faults.size);

export function Validator() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext("2d")!;
    const css = getComputedStyle(document.documentElement);
    const foam = css.getPropertyValue("--foam"), lime = css.getPropertyValue("--lime"), dim = css.getPropertyValue("--deep-3");
    let w = 0, pitch = 0, cols = 0, field = 0, time = prefersStill() ? 9 : 0, drawnAt = -1;

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      pitch = Math.max(4.6, Math.min(9, w / 145));
      cols = Math.floor(w / pitch);
      field = Math.ceil(DOTS / cols) * pitch;
      const h = field + 96;
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawnAt = -1;
      draw();
    };

    const draw = () => {
      if (time === drawnAt) return;
      drawnAt = time;
      c.clearRect(0, 0, w, field + 96);
      const front = (time / 2.6) * (w + 60) - 30;
      const size = pitch * 0.56, big = Math.max(pitch * 0.95, 7);
      // Two passes, one per colour, so the canvas changes fill only twice.
      for (const passed of [false, true]) {
        c.fillStyle = passed ? foam : dim;
        for (let i = 0; i < DOTS; i++) {
          if (faults.has(i)) continue;
          const x = (i % cols) * pitch;
          if (x < front === passed) c.fillRect(x, Math.floor(i / cols) * pitch, size, size);
        }
      }
      for (const [i, k] of faults) {
        const x0 = (i % cols) * pitch, y0 = Math.floor(i / cols) * pitch;
        const isRepeat = k >= REJECTED;
        const slot = isRepeat ? k - REJECTED : k;
        const step = Math.min(big * 1.5, (w * 0.46) / REPEATED);
        const x1 = (isRepeat ? w * 0.5 : 0) + slot * step, y1 = field + 60;
        const since = Math.max(0, (front - x0) / (w / 2.6));
        const f = Math.min(1, since / 1.1);
        const fall = f * f * (3 - 2 * f);
        c.fillStyle = f > 0 ? lime : dim;
        const e = size + (big - size) * Math.min(1, f * 4);
        const x = x0 + (x1 - x0) * fall, y = y0 + (y1 - y0) * f * f;
        if (isRepeat) c.fillRect(x, y, e, e);
        else {
          c.beginPath();
          c.arc(x + e / 2, y + e / 2, e / 2, 0, 7);
          c.fill();
        }
      }
      if (front > 0 && front < w) {
        c.fillStyle = lime;
        c.fillRect(front, 0, 2, field);
      }
    };

    resize();
    const ro = new ResizeObserver(() => canvas.clientWidth !== w && resize());
    ro.observe(canvas);
    const stop = onTickWhileVisible(canvas, (_, dt) => {
      if (canvas.getBoundingClientRect().top > innerHeight * 0.75 && time === 0) return;
      time = Math.min(9, time + dt);
      if (time < 4.2 || drawnAt < 4.2) draw();
    });
    return () => {
      ro.disconnect();
      stop();
    };
  }, [run]);

  return (
    <figure className={s.demo}>
      <canvas ref={ref} role="img" aria-label={`${n(delivered)} rows checked: ${n(accepted)} accepted, ${n(rejected)} rejected and ${n(repeated)} repeated.`} />
      <figcaption className={s.sum}>
        <div><strong>{n(rejected)}</strong> rejected: broken times and amounts</div>
        <div><strong>{n(repeated)}</strong> repeats of a row that had already arrived</div>
        <div><strong>{n(accepted)}</strong> accepted, out of {n(delivered)}</div>
        <button type="button" onClick={() => setRun(run + 1)}>Run it again</button>
      </figcaption>
    </figure>
  );
}
