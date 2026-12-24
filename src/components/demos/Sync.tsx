"use client";
import { useState } from "react";
import s from "./sync.module.css";

type Row = { value: number; at: number };
type Copy = Record<string, Row>;
type Phone = "a" | "b";
type State = { clock: number; a: Copy; b: Copy; cloud: Copy; online: Record<Phone, boolean>; note: string };

const names: Record<string, string> = { food: "Food", transport: "Transport", fun: "Going out" };
const start: Copy = { food: { value: 200, at: 0 }, transport: { value: 50, at: 0 }, fun: { value: 80, at: 0 } };

/** Last write wins, per record: the rule from Kalki's sync engine. */
function reconcile(local: Copy, remote: Copy) {
  const merged: Copy = {};
  let pushed = 0, pulled = 0;
  for (const id of Object.keys(local)) {
    const l = local[id]!, r = remote[id]!;
    if (l.at > r.at) pushed++;
    if (r.at > l.at) pulled++;
    merged[id] = r.at > l.at ? r : l;
  }
  return { merged, pushed, pulled };
}

function settle(state: State): State {
  let next = state;
  for (const p of ["a", "b", "a"] as Phone[])
    if (next.online[p]) {
      const { merged } = reconcile(next[p], next.cloud);
      next = { ...next, [p]: merged, cloud: merged };
    }
  return next;
}

export function Sync() {
  const [st, set] = useState<State>({ clock: 0, a: start, b: start, cloud: start, online: { a: true, b: true }, note: "Both phones agree." });

  const edit = (p: Phone, id: string, by: number) =>
    set((q) => {
      const at = q.clock + 1;
      const row = { value: Math.max(0, q[p][id]!.value + by), at };
      const next = { ...q, clock: at, [p]: { ...q[p], [id]: row } };
      return settle({ ...next, note: q.online[p] ? `${names[id]} changed and shared.` : `${names[id]} changed on this phone only. It will wait.` });
    });
  const toggle = (p: Phone) =>
    set((q) => {
      const online = { ...q.online, [p]: !q.online[p] };
      if (!online[p]) return { ...q, online, note: "One phone is offline. Keep editing, nothing stops working." };
      const { pushed, pulled } = reconcile(q[p], q.cloud);
      return settle({ ...q, online, note: pushed + pulled ? `Back online: ${pushed} sent, ${pulled} received. The latest change won each time.` : "Back online. Nothing had changed." });
    });

  return (
    <div className={s.demo}>
      {(["a", "b"] as Phone[]).map((p) => (
        <section key={p} className={s.phone} data-offline={!st.online[p] || undefined} aria-label={p === "a" ? "Your phone" : "Your other phone"}>
          <header>
            <h3>{p === "a" ? "Your phone" : "Your other phone"}</h3>
            <button type="button" role="switch" aria-checked={st.online[p]} onClick={() => toggle(p)}>{st.online[p] ? "Online" : "Offline"}<i /></button>
          </header>
          <ul>
            {Object.keys(names).map((id) => {
              const row = st[p][id]!;
              const pending = row.at > st.cloud[id]!.at;
              return (
                <li key={id}>
                  <span>{names[id]}{pending && <em>waiting</em>}</span>
                  <button type="button" onClick={() => edit(p, id, -10)} aria-label={`Lower ${names[id]} by 10 euros`}>−</button>
                  <output key={row.at}>€{row.value}</output>
                  <button type="button" onClick={() => edit(p, id, 10)} aria-label={`Raise ${names[id]} by 10 euros`}>+</button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className={s.note} aria-live="polite">{st.note}</p>
    </div>
  );
}
