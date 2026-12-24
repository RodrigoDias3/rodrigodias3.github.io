"use client";
import { useRef, useState } from "react";
import { commands, models, resolve, type Pin } from "@/lib/slash";
import s from "./ailab.module.css";

const tries = ["/code /short explain this regex", "/deep /bullets /precise compare Spark and pandas", "hi there", "/short /long tell me about water polo"];

/** Splits the text so that every known command can be coloured as it is typed. */
function Coloured({ text }: { text: string }) {
  return text.split(/(\s+)/).map((word, i) =>
    commands[word.slice(1).toLowerCase()] && word[0] === "/" ? <mark key={i}>{word}</mark> : word,
  );
}

export function AiLab() {
  const [text, setText] = useState(tries[0]!);
  const field = useRef<HTMLTextAreaElement>(null);
  const plan = resolve(text);
  const add = (name: string) => {
    const word = `/${name}`;
    const words = text.split(/\s+/).filter(Boolean);
    setText(words.includes(word) ? words.filter((w) => w !== word).join(" ") : `${word} ${text.trim()}`);
    field.current?.focus({ preventScroll: true });
  };

  return (
    <div className={s.demo}>
      <div className={s.field}>
        <div aria-hidden="true"><Coloured text={text} />{"\u200b"}</div>
        <textarea ref={field} value={text} onChange={(e) => setText(e.target.value.replace(/\n/g, " "))} aria-label="Message to the lab. Commands start with a slash." rows={1} spellCheck={false} maxLength={120} />
      </div>
      <div className={s.commands} role="group" aria-label="Add or remove a command">
        {Object.keys(commands).filter((c) => c !== "temp" && c !== "context").map((c) => (
          <button key={c} type="button" aria-pressed={plan.used.includes(c)} title={commands[c]!.what} onClick={() => add(c)}>/{c}</button>
        ))}
      </div>
      <div className={s.models}>
        {(Object.keys(models) as Pin[]).map((id) => (
          <div key={id} data-on={plan.model === id || undefined} data-maybe={plan.model === "router" || undefined}>
            <strong>{models[id].name}</strong>
            <span>{models[id].job}</span>
          </div>
        ))}
      </div>
      <div className={s.result} aria-live="polite">
        <p><strong>{plan.title}</strong> {plan.why}</p>
        {plan.sent.length > 0 && <ul>{plan.sent.map((l) => <li key={l}>{l}</li>)}</ul>}
      </div>
      <div className={s.tries}>
        <span>Or try</span>
        {tries.map((t) => <button key={t} type="button" onClick={() => setText(t)}>{t}</button>)}
      </div>
    </div>
  );
}
