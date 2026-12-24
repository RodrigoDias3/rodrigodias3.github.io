"use client";
import { useRef, useState } from "react";
import map from "@/content/lisbon-map.json";
import s from "./matching.module.css";

/** Map units are kilometres (PT-TM06, y down), so distances need no conversion. */
type Point = { x: number; y: number };
const VIEW = { x: 0, y: 350.5, w: 49, h: 41 };
const CELL = 0.56;
const work: Point = { x: 30.9, y: 378.2 };

const drivers = [
  { name: "Cascais", from: { x: 6.9, y: 382.3 }, to: work, max: 10 },
  { name: "Sintra", from: { x: 10.5, y: 370.9 }, to: { x: 30.4, y: 379.2 }, max: 15 },
  { name: "Loures", from: { x: 28.8, y: 367.5 }, to: work, max: 10 },
  { name: "Vila Franca", from: { x: 44.3, y: 353.7 }, to: { x: 34.9, y: 374.5 }, max: 15 },
  { name: "Seixal", from: { x: 34.8, y: 388.7 }, to: work, max: 10 },
];
const starts: { name: string; at: Point }[] = [
  { name: "Oeiras", at: { x: 16.6, y: 381.4 } },
  { name: "Amadora", at: { x: 23.4, y: 376 } },
  { name: "Alverca", at: { x: 40.2, y: 360.2 } },
  { name: "Almada", at: { x: 29.6, y: 384.7 } },
  { name: "Mafra", at: { x: 14.9, y: 355.6 } },
];

const km = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const snap = (p: Point): Point => ({ x: (Math.floor(p.x / CELL) + 0.5) * CELL, y: (Math.floor(p.y / CELL) + 0.5) * CELL });

/** The estimate HOVO's database uses: extra straight-line distance at 2.3 min/km, plus 2 minutes. */
function detour(d: (typeof drivers)[number], you: Point) {
  const extra = km(d.from, you) + km(you, snap(work)) + km(snap(work), d.to) - km(d.from, d.to);
  const raw = Math.max(0, extra) * 2.3 + 2;
  return { raw, shown: Math.max(5, Math.round(raw / 5) * 5), fits: raw <= d.max + 2 };
}

export function Matching() {
  const svg = useRef<SVGSVGElement>(null);
  const [pin, setPin] = useState<Point>(starts[0]!.at);
  const [held, setHeld] = useState(false);
  const you = snap(pin);
  const results = drivers.map((d) => ({ ...d, ...detour(d, you) })).sort((a, b) => a.raw - b.raw);
  const matches = results.filter((r) => r.fits);
  const best = matches[0];

  const place = (p: Point) =>
    setPin({ x: Math.min(VIEW.x + VIEW.w - 1, Math.max(VIEW.x + 1, p.x)), y: Math.min(VIEW.y + VIEW.h - 1, Math.max(VIEW.y + 1, p.y)) });
  const follow = (e: React.PointerEvent) => {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    place({ x: at.x, y: at.y });
  };
  const keys: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  return (
    <div className={s.demo}>
      <svg
        ref={svg}
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
        className={s.map}
        data-held={held || undefined}
        role="group"
        aria-label="Map of the Lisbon area with five example drivers"
        onPointerMove={(e) => held && follow(e)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
      >
        <g className={s.land}>{map.items.map((m) => <path key={m.name} d={m.d} />)}</g>
        {[...results].reverse().map((r) => {
          const on = r === best;
          return (
            <g key={r.name} className={on ? s.best : r.fits ? s.fits : s.route}>
              <path d={r.fits ? `M${r.from.x} ${r.from.y}L${you.x} ${you.y}L${work.x} ${work.y}L${r.to.x} ${r.to.y}` : `M${r.from.x} ${r.from.y}L${r.to.x} ${r.to.y}`} />
              <circle cx={r.from.x} cy={r.from.y} r=".55" />
              <text x={r.from.x} y={r.from.y - 1.15} textAnchor={r.from.x < 8 ? "start" : "middle"}>{r.name}</text>
            </g>
          );
        })}
        <circle className={s.work} cx={work.x} cy={work.y} r=".8" />
        <text className={s.workText} x={work.x + 1.4} y={work.y + 0.4}>Saldanha</text>
        <rect className={s.cell} x={you.x - CELL * 1.5} y={you.y - CELL * 1.5} width={CELL * 3} height={CELL * 3} />
        <g
          className={s.pin}
          transform={`translate(${pin.x} ${pin.y})`}
          tabIndex={0}
          role="button"
          aria-label="Your meeting point. Drag it, or move it with the arrow keys."
          onPointerDown={(e) => {
            e.currentTarget.ownerSVGElement!.setPointerCapture(e.pointerId);
            setHeld(true);
          }}
          onKeyDown={(e) => {
            const k = keys[e.key];
            if (!k) return;
            e.preventDefault();
            place({ x: pin.x + k[0] * CELL, y: pin.y + k[1] * CELL });
          }}
        >
          <circle r="3.4" className={s.grab} />
          <circle r="1.05" className={s.ball} />
          <path d="M-1.05 0h2.1M0-1.050v2.100" />
        </g>
      </svg>
      <div className={s.side}>
        <p className={s.result} aria-live="polite">
          {best ? (
            <>
              <strong>{matches.length === 1 ? "One driver" : `${matches.length} drivers`} can pick you up.</strong> The closest route starts in {best.name}, a detour of about {best.shown} minutes.
            </>
          ) : (
            <><strong>Nobody passes close enough yet.</strong> HOVO would say so, and suggest inviting neighbours and colleagues.</>
          )}
        </p>
        <div className={s.starts} role="group" aria-label="Start from">
          {starts.map((p) => (
            <button key={p.name} type="button" onClick={() => setPin(p.at)} aria-pressed={pin === p.at}>{p.name}</button>
          ))}
        </div>
        <p className={s.credit}>Example drivers. Map: {map.source}.</p>
      </div>
    </div>
  );
}
