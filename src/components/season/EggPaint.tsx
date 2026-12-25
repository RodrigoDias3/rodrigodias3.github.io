"use client";
import { useEffect, useRef, useState } from "react";
import { baubles, eggs, useEggs } from "@/lib/festive/found";
import { isSeason } from "@/lib/season";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";
import s from "./season.module.css";

/** Size of the picture of the egg, and of the paint that is wrapped around it. */
const W = 300, H = 384, U = 640, V = 400;
const WHITE = "#fffaf0", INK = "#0a1613";

/** For every pixel of the picture: which part of the shell it shows, and how much light falls on it. */
function turnery() {
  const across = new Float32Array(W * H).fill(-1), shade = new Float32Array(W * H), cover = new Uint8ClampedArray(W * H);
  for (let y = 0; y < H; y++) {
    const k = (y + 0.5) / (H / 2) - 1, half = (W / 2 - 2) * Math.sqrt(Math.max(0, 1 - k * k)) * (1 + 0.16 * k) * 0.94;
    for (let x = 0; x < W; x++) {
      const out = (x + 0.5 - W / 2) / Math.max(1, half), i = y * W + x, edge = half - Math.abs(x + 0.5 - W / 2);
      if (edge <= 0) continue;
      cover[i] = Math.min(1, edge) * 255;
      across[i] = Math.asin(out) / 6.283 + 0.25;
      const deep = Math.sqrt(Math.max(0, 1 - out * out)), light = -out * 0.45 - k * 0.5 + deep * 0.72;
      shade[i] = 0.62 + 0.42 * Math.max(0, light) + Math.max(0, light - 0.9) * 1.6;
    }
  }
  return { across, shade, cover };
}

/** An egg on a lathe. Hold the brush against it and the paint goes around. */
export function EggPaint() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<CanvasRenderingContext2D>(null);
  const brush = useRef<string>(INK);
  const fresh = useRef(true);
  const [picked, pick] = useState("ink");
  const found = useEggs();
  const colours = [{ id: "ink", name: "ink", colour: INK, open: true }, ...baubles.map(({ id }) => ({ id, ...eggs[id], open: found.includes(id) }))];

  useEffect(() => {
    if (!isSeason("easter")) return;
    const el = canvas.current!, c = el.getContext("2d")!, still = prefersStill();
    const sheet = document.createElement("canvas");
    sheet.width = U;
    sheet.height = V;
    const p = (paint.current = sheet.getContext("2d", { willReadFrequently: true })!);
    p.fillStyle = WHITE;
    p.fillRect(0, 0, U, V);
    p.lineCap = "round";
    const { across, shade, cover } = turnery(), image = c.createImageData(W, H);
    let turn = 0, hold: { x: number; y: number } | undefined, last: { u: number; v: number } | undefined;

    const dab = () => {
      if (!hold) return;
      const x = Math.round(hold.x), y = Math.round(hold.y), a = across[y * W + x];
      if (a === undefined || x < 0 || x >= W || a < 0) return void (last = undefined);
      const now = { u: (((a + turn) % 1) + 1) % 1 * U, v: (y / H) * V };
      if (!last) last = now;
      // The short way around, and once more on each side so that the seam does not show.
      let from = last.u;
      if (from - now.u > U / 2) from -= U;
      if (now.u - from > U / 2) from += U;
      p.strokeStyle = brush.current;
      p.lineWidth = 18;
      for (const by of [-U, 0, U]) {
        p.beginPath();
        p.moveTo(from + by, last.v);
        p.lineTo(now.u + by + 0.01, now.v);
        p.stroke();
      }
      last = now;
      fresh.current = true;
    };
    const draw = () => {
      const from = p.getImageData(0, 0, U, V).data, to = image.data;
      for (let y = 0, i = 0; y < H; y++) {
        const row = Math.floor((y / H) * V) * U;
        for (let x = 0; x < W; x++, i++) {
          if (!cover[i]) continue;
          const u = Math.floor((((across[i]! + turn) % 1) + 1) % 1 * U), k = (row + u) * 4, l = shade[i]!;
          to[i * 4] = from[k]! * l;
          to[i * 4 + 1] = from[k + 1]! * l;
          to[i * 4 + 2] = from[k + 2]! * l;
          to[i * 4 + 3] = cover[i]!;
        }
      }
      c.putImageData(image, 0, 0);
    };
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      hold = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
      dab();
    };
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      last = undefined;
      at(e);
    };
    const move = (e: PointerEvent) => hold && at(e);
    const up = () => (hold = last = undefined);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    let wait = 0;
    const stop = onTickWhileVisible(el, (_, dt) => {
      const spinning = !still && document.documentElement.dataset.falling !== "off";
      if (spinning) turn = (turn + dt * 0.24) % 1;
      dab();
      // Thirty pictures a second are enough for something this slow.
      wait += dt;
      if (wait < 0.03 || (!spinning && !fresh.current)) return;
      wait = 0;
      fresh.current = false;
      draw();
    });
    return () => {
      stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  const clean = () => {
    const p = paint.current!;
    p.fillStyle = WHITE;
    p.fillRect(0, 0, U, V);
    fresh.current = true;
  };
  /** Bands of stripes, waves and dots in the colours that are open. */
  const surprise = () => {
    clean();
    const p = paint.current!, open = colours.filter((c) => c.open).map((c) => c.colour);
    let k = Math.floor(Math.random() * open.length);
    for (let v = 52; v < V - 40; v += 50) {
      p.strokeStyle = p.fillStyle = open[k++ % open.length]!;
      const kind = Math.floor(Math.random() * 4), n = 8 + Math.floor(Math.random() * 3) * 4;
      p.lineWidth = kind === 0 ? 22 : 10;
      p.beginPath();
      if (kind === 3) for (let i = 0; i < n; i++) { p.moveTo((i / n) * U + 23, v); p.arc((i / n) * U + 12, v, 11, 0, 6.3); }
      else for (let u = 0; u <= U; u += 2) p.lineTo(u, v + (kind === 0 ? 0 : kind === 1 ? Math.sin((u / U) * 6.283 * n) * 12 : (Math.abs((((u / U) * n) % 1) - 0.5) - 0.25) * 52));
      if (kind === 3) p.fill();
      else p.stroke();
    }
  };

  return (
    <div className={`${s.stand} ${s.easel}`} data-only="easter">
      <canvas ref={canvas} width={W} height={H} role="img" aria-label="A turning egg to paint. Hold the pointer on it, or use the buttons." />
      <ul aria-label="Paint">
        {colours.map(({ id, name, colour, open }) => (
          <li key={id}>
            <button type="button" disabled={!open} aria-pressed={picked === id} aria-label={open ? `Paint with ${name}` : `${name}, still inside its egg`} style={{ "--paint": colour } as React.CSSProperties} onClick={() => { pick(id); brush.current = colour; }} />
          </li>
        ))}
      </ul>
      <p><button type="button" onClick={surprise}>Paint it for me</button> <button type="button" onClick={clean}>Start over</button></p>
    </div>
  );
}

export function EggNote() {
  const found = useEggs();
  const missing = baubles.filter((b) => !found.includes(b.id));
  return (
    <p className={s.note} data-only="easter">
      {missing.length === 0 ? "All five eggs have hatched, so every colour is yours. Hold the brush on the egg." : (
        <>
          Hold the brush on the egg to paint it. {found.length ? "More eggs hang" : "Five eggs hang"} at the top of{" "}
          {missing.map((b, i) => (
            <span key={b.id}>{i > 0 && (i === missing.length - 1 ? " and " : ", ")}<a href={`#${b.id}`}>{b.label}</a></span>
          ))}, each with a colour and a duckling inside.
        </>
      )}
    </p>
  );
}
