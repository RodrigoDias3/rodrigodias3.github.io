"use client";
import { useId, useState } from "react";
import s from "./deciles.module.css";

/** Out-of-fold results of the final model, best tenth first. rate = share that bought again. */
const tenths = [
  { rows: 402, rate: 0.965 }, { rows: 401, rate: 0.848 }, { rows: 402, rate: 0.776 }, { rows: 401, rate: 0.698 }, { rows: 402, rate: 0.53 },
  { rows: 401, rate: 0.466 }, { rows: 402, rate: 0.373 }, { rows: 401, rate: 0.342 }, { rows: 402, rate: 0.289 }, { rows: 402, rate: 0.251 },
];
const total = tenths.reduce((t, d) => t + d.rows, 0);
const buyers = tenths.reduce((t, d) => t + d.rows * d.rate, 0);

export function Deciles() {
  const [take, setTake] = useState(3);
  const id = useId();
  const chosen = tenths.slice(0, take);
  const rows = chosen.reduce((t, d) => t + d.rows, 0);
  const hits = chosen.reduce((t, d) => t + d.rows * d.rate, 0);
  const pc = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <figure className={s.demo}>
      <div className={s.chart}>
        <div className={s.bars} aria-hidden="true">
          {tenths.map((d, i) => (
            <button type="button" tabIndex={-1} key={i} data-on={i < take || undefined} onClick={() => setTake(i + 1)}>
              <span style={{ height: `${d.rate * 100}%` }}><b>{pc(d.rate)}</b></span>
            </button>
          ))}
          <i style={{ bottom: `${(buyers / total) * 100}%` }}><em>Average, {pc(buyers / total)}</em></i>
        </div>
        <input id={id} type="range" min={1} max={10} value={take} onChange={(e) => setTake(+e.target.value)} aria-valuetext={`Top ${take * 10} percent`} />
        <label htmlFor={id}><span>Highest scores</span><span className="sr">, how far down the list to go</span><span>Lowest</span></label>
      </div>
      <figcaption aria-live="polite">
        <strong>Top {take * 10}%</strong>
        <p>Contact {rows.toLocaleString("en-GB")} of {total.toLocaleString("en-GB")}. {pc(hits / rows)} buy again, and you reach {pc(hits / buyers)} of everyone who does.</p>
      </figcaption>
    </figure>
  );
}
