"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { records, type RecordEntry } from "@/content/records";
import { asset } from "@/lib/asset";
import { createPlayer, spotifyLink, type Player } from "@/lib/spotify";
import { prefersStill } from "@/lib/ticker";
import s from "./records.module.css";

const colours = (r: RecordEntry) => ({ "--paper": r.colours[0], "--ink": r.colours[1] }) as CSSProperties;

/** A shelf of records. Pick one and it slides out of its sleeve, lands on the deck and plays. */
export function Records({ text }: { text: string }) {
  const [on, setOn] = useState<number>();
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const player = useRef<Promise<Player>>(undefined);
  const record = on === undefined ? undefined : records[on];

  useEffect(() => () => void player.current?.then((p) => p.destroy(), () => {}), []);

  const play = (r: RecordEntry) => {
    setFailed(false);
    setPlaying(!r.uri);
    if (!r.uri) return;
    if (player.current) {
      void player.current.then((p) => { p.loadUri(r.uri!); p.play(); });
      return;
    }
    player.current = createPlayer(screen.current!, r.uri, setPlaying);
    player.current.catch(() => { player.current = undefined; setFailed(true); });
  };

  const pick = (i: number, sleeve: HTMLElement) => {
    const r = records[i]!;
    if (i === on) {
      if (r.uri && player.current) void player.current.then((p) => p.togglePlay());
      else setPlaying(!playing);
      return;
    }
    setOn(i);
    play(r);
    if (prefersStill()) return;
    // Out of the sleeve first, then across to the deck.
    const from = sleeve.getBoundingClientRect(), to = deck.current!.getBoundingClientRect();
    const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2;
    const size = (from.width * 0.94) / to.width;
    deck.current!.firstElementChild!.animate(
      [
        { transform: `translate(${x}px,${y}px) scale(${size})`, clipPath: "inset(0 0 100%)", easing: "cubic-bezier(.3,0,.4,1)" },
        { transform: `translate(${x}px,${y - from.height}px) scale(${size})`, clipPath: "inset(0)", offset: 0.4, easing: "cubic-bezier(.5,0,.1,1)" },
        { transform: "none", clipPath: "inset(0)" },
      ],
      { duration: 1200 },
    );
  };

  return (
    <div className={`wrap ${s.music}`} data-records="">
      <div className={s.shelf}>
        <h3 data-rise="">{text}</h3>
        <ul>
          {records.map((r, i) => (
            <li key={r.title}>
              <button type="button" className={s.sleeve} style={colours(r)} aria-pressed={i === on} aria-label={`${r.title} ${r.artist}, ${i === on && playing ? "pause" : "play"}`} onClick={(e) => pick(i, e.currentTarget)}>
                <span className={s.vinyl} data-out={i === on || undefined} />
                <span className={s.cover}>
                  {r.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element -- static export
                    <img src={asset(`/img/${r.cover}`)} width={300} height={300} alt="" loading="lazy" />
                  ) : (
                    <><strong>{r.title}</strong>{" "}<span>{r.artist}</span></>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.player}>
        <div ref={deck} className={s.deck} data-playing={playing || undefined} aria-hidden="true">
          <div className={s.disc} data-empty={!record || undefined} style={record && colours(record)}>
            {record && (
              <div className={s.label}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                {record.cover ? <img src={asset(`/img/${record.cover}`)} width={300} height={300} alt="" /> : <span>{record.title}</span>}
              </div>
            )}
          </div>
        </div>
        <div className={s.now} aria-live="polite">
          {record ? (
            <>
              <p className={s.title}>{record.title}</p>
              <p>{record.artist}{record.note && <>. {record.note}</>}</p>
              {failed && record.uri && <p>Spotify didn’t load. <a href={spotifyLink(record.uri)}>Open the song there</a>.</p>}
            </>
          ) : (
            <p className={s.title}>Pick a record.</p>
          )}
        </div>
        <div ref={screen} className={s.screen} />
      </div>
    </div>
  );
}
