"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Surface } from "@/lib/surface";
import { onTickWhileVisible, prefersStill } from "@/lib/ticker";
import s from "./beyond.module.css";

/** Seven ropes, low to high: a pentatonic scale, so any order sounds right. */
const NOTES = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23];

/** One plucked string, computed once per note (Karplus-Strong). */
function pluck(audio: AudioContext, hz: number) {
  const rate = audio.sampleRate, length = Math.floor(rate * 2.6), period = Math.round(rate / hz);
  const buffer = audio.createBuffer(1, length, rate), out = buffer.getChannelData(0);
  for (let i = 0; i < period; i++) out[i] = Math.random() * 2 - 1;
  for (let i = period; i < length; i++) out[i] = 0.4985 * (out[i - period]! + out[Math.max(0, i - period - 1)]!);
  for (let i = 0; i < length; i++) out[i]! *= 1 - i / length;
  return buffer;
}

export function LaneRopes({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sound, setSound] = useState(false);
  const audio = useRef<{ ctx: AudioContext; notes: AudioBuffer[]; out: GainNode } | null>(null);
  const on = useRef(false);
  const strike = useRef<(rope: number, x: number, force: number) => void>(() => {});

  const play = useCallback((rope: number, force: number, delay = 0) => {
    const a = audio.current;
    if (!a || !on.current) return;
    const src = a.ctx.createBufferSource(), gain = a.ctx.createGain();
    src.buffer = a.notes[rope]!;
    gain.gain.value = Math.min(0.5, 0.14 + force * 0.05);
    src.connect(gain).connect(a.out);
    src.start(a.ctx.currentTime + delay);
  }, []);

  const toggle = () => {
    if (!audio.current) {
      const ctx = new AudioContext(), out = ctx.createGain(), soft = ctx.createBiquadFilter();
      soft.type = "lowpass";
      soft.frequency.value = 2600;
      out.gain.value = 0.7;
      out.connect(soft).connect(ctx.destination);
      audio.current = { ctx, out, notes: NOTES.map((hz) => pluck(ctx, hz)) };
    }
    void audio.current.ctx.resume();
    on.current = !on.current;
    setSound(on.current);
    if (on.current) swim();
  };

  /** Plays all seven in order, for keyboards and touch screens. */
  const swim = () => NOTES.forEach((_, i) => setTimeout(() => strike.current(NOTES.length - 1 - i, 0.12 + i * 0.12, 5), i * 130));

  useEffect(() => {
    const canvas = ref.current!;
    const c = canvas.getContext("2d")!;
    const css = getComputedStyle(document.documentElement);
    const lime = css.getPropertyValue("--lime"), foam = css.getPropertyValue("--foam");
    const still = prefersStill();
    const ropes = NOTES.map(() => new Surface(110, 0.012, 0.012, 0.3));
    let w = 0, h = 0, ratio = 1;
    const rest = (i: number) => h * ((i + 0.7) / (NOTES.length + 0.4));

    const draw = () => {
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, w, h);
      const gap = w < 700 ? 11 : 17, r = w < 700 ? 3.6 : 6;
      ropes.forEach((rope, i) => {
        const y0 = rest(i);
        // Floats near each end are solid and the middle alternates, as on a real lane.
        for (let k = 0, x = gap / 2; x < w; x += gap, k++) {
          const f = x / w, end = f < 0.13 || f > 0.87;
          const dy = rope.at(f) * Math.min(1, f * 14, (1 - f) * 14);
          c.fillStyle = end || k % 8 < 4 ? lime : foam;
          c.beginPath();
          c.ellipse(x, y0 + dy, r * 0.82, r, 0, 0, 7);
          c.fill();
        }
      });
    };
    const resize = () => {
      ratio = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      draw();
    };
    strike.current = (i, x, force) => {
      if (!still) ropes[i]!.disturb(x, force, 4);
      play(i, Math.abs(force));
    };

    let py: number | null = null;
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect(), y = e.clientY - box.top, x = (e.clientX - box.left) / w;
      if (py !== null)
        for (let i = 0; i < NOTES.length; i++) {
          const at = rest(i);
          if ((py - at) * (y - at) < 0) strike.current(i, x, Math.max(-8, Math.min(8, (y - py) * 0.4 + Math.sign(y - py) * 2.5)));
        }
      py = y;
    };
    const down = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect(), y = e.clientY - box.top;
      const i = NOTES.reduce((best, _, k) => (Math.abs(rest(k) - y) < Math.abs(rest(best) - y) ? k : best), 0);
      strike.current(i, (e.clientX - box.left) / w, 6);
      py = y;
    };
    const leave = () => (py = null);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerleave", leave);
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    let greeted = false;
    const stop = still
      ? () => {}
      : onTickWhileVisible(canvas, (_, dt) => {
          if (!greeted && canvas.getBoundingClientRect().top < innerHeight * 0.6) {
            greeted = true;
            ropes.forEach((r, i) => setTimeout(() => r.disturb(0.1 + i * 0.12, 5, 4), i * 90));
          }
          if (ropes.every((r) => r.calm)) return;
          for (const rope of ropes) rope.step(dt);
          draw();
        });
    return () => {
      stop();
      ro.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [play]);

  useEffect(() => () => void audio.current?.ctx.close(), []);

  return (
    <div className={s.ropes}>
      <canvas ref={ref} role="img" aria-label="Seven pool lane ropes that move and sound like strings when touched" />
      <div className={`wrap ${s.foot}`}>
        <p>{text}</p>
        <div className={s.controls}>
          <button type="button" onClick={toggle} aria-pressed={sound}>{sound ? "Turn sound off" : "Turn sound on"}</button>
          {sound && <button type="button" onClick={swim}>Play all seven</button>}
        </div>
      </div>
    </div>
  );
}
