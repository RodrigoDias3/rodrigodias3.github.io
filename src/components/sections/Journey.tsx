"use client";
import { useRef, useState, type CSSProperties } from "react";
import { Bauble } from "@/components/season/Bauble";
import { Egg } from "@/components/season/Egg";
import { Mask } from "@/components/season/Mask";
import { Raisins } from "@/components/season/Raisins";
import { Lines } from "@/components/ui/Lines";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { axis, entries, lanes, type Entry } from "@/content/journey";
import s from "./journey.module.css";

const months = (d: string) => +d.slice(0, 4) * 12 + +d.slice(5) - 1;
const from = months(axis.from), span = months(axis.to) - from;
const left = (e: Entry) => ((months(e.from) - from) / span) * 100;
const width = (e: Entry) => ((e.to ? months(e.to) + 1 : months(axis.to)) - months(e.from)) / span * 100;
const years = Array.from({ length: span / 12 }, (_, i) => +axis.from.slice(0, 4) + i);

function Detail({ e }: { e: Entry }) {
  return (
    <>
      <ul className={s.points}>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
      {e.tools && <p className={s.tools}>{e.tools.join(", ")}</p>}
    </>
  );
}

export function Journey() {
  const [id, pick] = useState("engineer");
  const list = useRef<HTMLDivElement>(null);
  const chosen = entries.find((e) => e.id === id)!;
  const byTime = [...entries].sort((a, b) => months(a.from) - months(b.from));

  const onKey = (ev: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (!step) return;
    ev.preventDefault();
    const next = byTime[(byTime.findIndex((e) => e.id === id) + step + byTime.length) % byTime.length]!;
    pick(next.id);
    list.current?.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  };

  return (
    <section id="journey" className={`on-light ${s.journey}`} aria-labelledby="journey-title">
      <WaveEdge color="var(--foam)" />
      <Bauble id="journey" />
      <Raisins id="journey" />
      <Mask id="journey" />
      <Egg id="journey" />
      <div className="wrap">
        <Lines text="Four lanes, often at the same time." id="journey-title" className={s.heading} />

        <div className={s.chart} data-twinkle="">
          <div className={s.years} aria-hidden="true">{years.map((y) => <span key={y}>{y}</span>)}</div>
          <div ref={list} role="tablist" aria-label="Career and studies, oldest first" onKeyDown={onKey}>
            {lanes.map((lane) => (
              <div key={lane} className={s.lane} role="presentation">
                <span className={s.laneName} aria-hidden="true">{lane}</span>
                {entries.filter((e) => e.lane === lane).map((e) => (
                  <button
                    key={e.id}
                    id={`tab-${e.id}`}
                    type="button"
                    data-snow=""
                    role="tab"
                    aria-selected={e.id === id}
                    aria-controls="journey-panel"
                    aria-label={`${e.short}: ${e.title}, ${e.place}, ${e.when}`}
                    tabIndex={e.id === id ? 0 : -1}
                    data-open={e.openStart || undefined}
                    data-now={!e.to || undefined}
                    data-tight={width(e) < 5 || undefined}
                    style={{ "--x": `${left(e)}%`, "--w": `${width(e)}%` } as CSSProperties}
                    onClick={() => pick(e.id)}
                  >
                    <span>{e.short}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div id="journey-panel" role="tabpanel" aria-labelledby={`tab-${id}`} className={s.panel} key={id}>
            <div>
              <h3>{chosen.title}</h3>
              <p className={s.place}>{chosen.place}</p>
              <p>{chosen.when}</p>
            </div>
            <div><Detail e={chosen} /></div>
          </div>
        </div>

        <ol className={s.stack}>
          {[...byTime].reverse().map((e) => (
            <li key={e.id}>
              <details open={e.id === "engineer"}>
                <summary>
                  <span className={s.mini} aria-hidden="true"><i style={{ left: `${left(e)}%`, width: `${Math.max(width(e), 3)}%` }} /></span>
                  <strong>{e.title}</strong>
                  <span>{e.place}</span>
                  <span>{e.when}</span>
                </summary>
                <Detail e={e} />
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
