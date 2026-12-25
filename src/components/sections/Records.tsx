"use client";
import { useEffect, useRef, useState } from "react";
import { Daisy } from "@/components/season/Daisy";
import { DiscoBall } from "@/components/season/DiscoBall";
import { Tambourine } from "@/components/season/Tambourine";
import { Wreath } from "@/components/season/Wreath";
import { records, type RecordEntry } from "@/content/records";
import { asset } from "@/lib/asset";
import { createPlayer, trackLink, trackUri, type Player } from "@/lib/spotify";
import { prefersStill } from "@/lib/ticker";
import s from "./records.module.css";

const Cover = ({ of }: { of: RecordEntry }) => (
  // eslint-disable-next-line @next/next/no-img-element -- static export
  <img src={asset(`/img/${of.cover}`)} width={520} height={520} alt="" loading="lazy" />
);

/** A shelf of records. Pick one and it slides out of its sleeve, lands on the deck and plays. */
export function Records({ text }: { text: string }) {
  const [on, setOn] = useState<number>();
  const [playing, setPlaying] = useState(false);
  /** What to tell people when the song has not started by itself. */
  const [help, setHelp] = useState<"press" | "failed">();
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);
  const deck = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const player = useRef<Promise<Player>>(undefined);
  const wanted = useRef<string>(undefined);
  const record = on === undefined ? undefined : records[on];

  useEffect(() => () => {
    clearTimeout(waiting.current);
    void player.current?.then((p) => p.destroy(), () => {});
  }, []);

  const heard = (now: boolean) => {
    setPlaying(now);
    if (!now) return;
    clearTimeout(waiting.current);
    setHelp(undefined);
  };

  /** Safari keeps the song silent until the play button inside Spotify's own player is pressed. */
  const start = (p: Player) => {
    p.play();
    clearTimeout(waiting.current);
    waiting.current = setTimeout(() => setHelp("press"), 2500);
  };

  const play = (uri: string) => {
    clearTimeout(waiting.current);
    setHelp(undefined);
    setPlaying(false);
    wanted.current = uri;
    const first = !player.current;
    const next = (p: Player) => {
      if (wanted.current !== uri) return;
      if (!first) p.loadUri(uri);
      start(p);
    };
    if (first) {
      player.current = createPlayer(screen.current!, uri, heard);
      player.current.catch(() => { player.current = undefined; setHelp("failed"); });
    }
    void player.current!.then(next, () => {});
  };

  const pick = (i: number, sleeve: HTMLElement) => {
    if (i === on && player.current) {
      void player.current.then((p) => p.togglePlay(), () => {});
      return;
    }
    setOn(i);
    play(trackUri(records[i]!.track));
    if (i === on) return;
    // On a phone the deck sits below the shelf. Once the record is out, follow it down.
    const still = prefersStill();
    setTimeout(() => deck.current?.parentElement!.scrollIntoView({ block: "nearest", behavior: still ? "instant" : "smooth" }), still ? 0 : 450);
    if (still) return;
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
            <li key={r.track}>
              <button type="button" data-snow="" className={s.sleeve} aria-pressed={i === on} aria-labelledby={`record-${r.track}`} onClick={(e) => pick(i, e.currentTarget)}>
                <span className={s.vinyl} data-out={i === on || undefined} />
                <span className={s.cover}><Cover of={r} /></span>
              </button>
              <p id={`record-${r.track}`} className={s.caption}><strong>{r.title}</strong> <span>{r.artist}</span></p>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.player}>
        <div ref={deck} className={s.deck} data-playing={playing || undefined} aria-hidden="true">
          <div className={s.disc} data-empty={!record || undefined}>
            {!record && <><Wreath /><DiscoBall /><Tambourine /><Daisy /></>}
            {record && <div className={s.label}><Cover of={record} /></div>}
          </div>
        </div>
        <div className={s.now} aria-live="polite">
          {!record && <p>Pick a record.</p>}
          {record && help === "press" && <p>Press play below to hear it.</p>}
          {record && help === "failed" && (
            <>
              <p>The Spotify player couldn’t load here.</p>
              <a href={trackLink(record.track)}>Play {record.title} on Spotify</a>
            </>
          )}
        </div>
        <div ref={screen} className={s.screen} />
      </div>
    </div>
  );
}
