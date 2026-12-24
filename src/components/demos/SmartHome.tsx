"use client";
import { useEffect, useReducer } from "react";
import s from "./smarthome.module.css";

type State = {
  mode: "ready" | "code" | "old" | "new";
  typed: string;
  stored: string;
  door: boolean; blind: boolean; fan: boolean; bedroom: boolean; living: boolean; armed: boolean; night: boolean;
  buzzer: number;
  someone: number;
  note: string;
};
type Action = { key: string } | { walk: true } | { night: true } | { quiet: true };

const start: State = {
  mode: "ready", typed: "", stored: "0000",
  door: false, blind: false, fan: false, bedroom: false, living: false, armed: false, night: false,
  buzzer: 0, someone: 0, note: "The code starts as 0000. Press C, type it, then press C again.",
};

/** What each key does when nobody is typing a code. */
const legend: Record<string, string> = { "1": "Bedroom", "2": "Living", "3": "Lights off", A: "Bell", B: "New code", C: "Enter", "*": "Blind", "0": "Shut door", "#": "Cooling", D: "Alarm" };
const keys = ["1", "2", "3", "A", "4", "5", "6", "B", "7", "8", "9", "C", "*", "0", "#", "D"];

/** The same rules as the Arduino sketch, one key at a time. */
function step(st: State, a: Action): State {
  if ("quiet" in a) return { ...st, buzzer: 0, someone: 0 };
  if ("night" in a) return { ...st, night: !st.night, note: st.night ? "Daylight again. The outside lamp turns itself off." : "The light sensor sees it is dark, so the outside lamp comes on." };
  if ("walk" in a) return { ...st, someone: st.someone + 1, buzzer: st.armed ? 5 : 0, note: st.armed ? "Movement while the alarm is on. The buzzer sounds five times." : "The sensor saw someone, but the alarm is off. Press D to arm it." };

  const k = a.key;
  if (st.mode !== "ready") {
    if (k !== "C") return /[ABD]/.test(k) || st.typed.length > 3 ? st : { ...st, typed: st.typed + k };
    const right = st.typed === st.stored;
    if (st.mode === "new") return st.typed.length === 4 ? { ...st, mode: "ready", stored: st.typed, typed: "", note: "New code saved. The old one no longer opens the door." } : { ...st, note: "A code has four digits." };
    if (st.mode === "old") return right ? { ...st, mode: "new", typed: "", note: "Correct. Now type the new code, then C." } : { ...st, mode: "ready", typed: "", note: "Wrong code. You can only change it if you know the current one." };
    return { ...st, mode: "ready", typed: "", door: right || st.door, note: right ? "Correct. The servo turns and the door opens. Press 0 to shut it." : "Wrong code. The door doesn’t move." };
  }
  switch (k) {
    case "C": return { ...st, mode: "code", typed: "", note: "Type the four digits, then C." };
    case "B": return { ...st, mode: "old", typed: "", note: "Type the current code first, then C." };
    case "A": return { ...st, buzzer: 3, note: "Someone is at the door." };
    case "D": return { ...st, armed: !st.armed, buzzer: st.armed ? 1 : 2, note: st.armed ? "Alarm off. One beep." : "Alarm on. Two beeps. Now try walking past the sensor." };
    case "0": return { ...st, door: false, note: st.door ? "Door shut." : "The door was already shut." };
    case "1": return { ...st, bedroom: !st.bedroom, note: `Bedroom light ${st.bedroom ? "off" : "on"}.` };
    case "2": return { ...st, living: !st.living, note: `Living room light ${st.living ? "off" : "on"}.` };
    case "3": return { ...st, bedroom: false, living: false, note: "All the lights off." };
    case "*": return { ...st, blind: !st.blind, note: `The motor turns 1,024 steps and the blind goes ${st.blind ? "up" : "down"}.` };
    case "#": return { ...st, fan: !st.fan, note: `Cooling ${st.fan ? "off" : "on"}. One letter over the serial cable tells the second board to update the display.` };
    default: return { ...st, note: `Nothing is wired to ${k}.` };
  }
}

export function SmartHome() {
  const [st, act] = useReducer(step, start);
  const { buzzer, someone } = st;
  useEffect(() => {
    if (!buzzer && !someone) return;
    const t = setTimeout(() => act({ quiet: true }), Math.max(buzzer * 420, 2600));
    return () => clearTimeout(t);
  }, [buzzer, someone]);

  return (
    <div className={s.demo} data-night={st.night || undefined}>
      <div className={s.scene}>
        <svg viewBox="0 0 640 400" role="img" aria-label={`Model house. Door ${st.door ? "open" : "shut"}, blind ${st.blind ? "down" : "up"}, bedroom light ${st.bedroom ? "on" : "off"}, living room light ${st.living ? "on" : "off"}, alarm ${st.armed ? "on" : "off"}.`}>
          <path className={s.line} d="M10 350H630" />
          <path className={s.wall} d="M120 60H520V350H120Z" />
          <path className={s.line} d="M104 60H536" data-snow="" />
          <g className={s.room} data-on={st.bedroom || undefined}><path d="M160 100H280V180H160Z" /><path className={s.line} d="M220 100V180" /></g>
          <g className={s.room} data-on={st.living || undefined}><path d="M350 200H480V290H350Z" /></g>
          <g className={s.blind} data-down={st.blind || undefined}><path d="M350 200H480V290H350Z" /></g>
          <path className={s.line} d="M340 200H490M350 200V290H480V200" />
          <path className={s.hole} d="M190 220H270V350H190Z" />
          <g className={s.door} data-open={st.door || undefined}><path d="M190 220H270V350H190Z" /><circle cx="258" cy="288" r="4.5" /></g>
          <g className={s.fan} data-on={st.fan || undefined}><circle cx="420" cy="130" r="32" /><path d="M420 130c-6-18 2-26 10-26s8 16-10 26c18-6 26 2 26 10s-16 8-26-10c6 18-2 26-10 26s-8-16 10-26c-18 6-26-2-26-10s16-8 26 10" /></g>
          <g className={s.sensor} data-on={st.armed || undefined}><path d="M214 206a16 12 0 0 1 32 0Z" /></g>
          <g className={s.lamp} data-on={st.night || undefined}><circle className={s.glow} cx="585" cy="196" r="46" /><path className={s.line} d="M585 210V350" /><circle className={s.bulb} cx="585" cy="196" r="14" /></g>
          {buzzer > 0 && <g className={s.buzz} key={`${st.note}${buzzer}`} style={{ animationIterationCount: buzzer }}><path d="M70 246a26 26 0 0 0 0 44M52 234a44 44 0 0 0 0 68M34 222a62 62 0 0 0 0 92" /></g>}
          {someone > 0 && <g className={s.person} key={someone}><circle cx="0" cy="262" r="13" /><path d="M-11 280H11L14 350H2L0 316-2 350H-14Z" /></g>}
        </svg>
        <div className={s.world}>
          <button type="button" onClick={() => act({ walk: true })}>Walk past the sensor</button>
          <button type="button" onClick={() => act({ night: true })}>{st.night ? "Make it day" : "Make it night"}</button>
        </div>
      </div>
      <div className={s.panel} data-snow="">
        <p className={s.display} aria-hidden="true">
          {st.mode === "ready" ? <>Cooling: {st.fan ? "on" : "off"}<br />Alarm: {st.armed ? "on" : "off"}</> : <>{{ code: "Code", old: "Current code", new: "New code" }[st.mode]}<br />{"*".repeat(st.typed.length).padEnd(4, "_")}</>}
        </p>
        <div className={s.keys} role="group" aria-label="Keypad">
          {keys.map((k) => (
            <button key={k} type="button" data-red={/\D/.test(k) || undefined} onClick={() => act({ key: k })}>
              <b>{k}</b><span>{legend[k]}</span>
            </button>
          ))}
        </div>
      </div>
      <p className={s.note} aria-live="polite">{st.note}</p>
    </div>
  );
}
