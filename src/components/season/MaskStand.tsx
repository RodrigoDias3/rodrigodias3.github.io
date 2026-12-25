"use client";
import { baubles, masks, parade, useMasks, wearMask } from "@/lib/festive/found";
import { MaskArt } from "./MaskArt";
import s from "./season.module.css";

/** The masks found so far. Pick one and the ball puts it on. */
export function MaskStand() {
  const found = useMasks();
  return (
    <div className={s.stand} data-only="carnival">
      <ul aria-label="Masks">
        {baubles.map(({ id }) => (
          <li key={id}>
            {found.includes(id) ? (
              <button type="button" aria-pressed={found.at(-1) === id} aria-label={`Put the ${masks[id]} mask on the ball`} onClick={() => wearMask(id)}><MaskArt id={id} /></button>
            ) : (
              <svg viewBox="-4 -6 108 118" role="img" aria-label="A mask still to find"><path d="M50 2Q90 4 88 50q-4 46-38 58Q16 96 12 50 10 4 50 2Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 7" opacity=".55" /></svg>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MaskNote() {
  const found = useMasks();
  const missing = baubles.filter((b) => !found.includes(b.id));
  return (
    <div className={s.note} data-only="carnival">
      {missing.length === 0 ? (
        <>All five masks are yours. Pick what the ball wears<span className={s.moving}>, or <button type="button" onClick={parade}>call the parade back</button></span>.</>
      ) : (
        <>
          {found.length > 0 ? "Pick a mask and the ball wears it. More hang" : "Five masks hang around the site, and the ball wears what you find. Look"} at the top of{" "}
          {missing.map((b, i) => (
            <span key={b.id}>{i > 0 && (i === missing.length - 1 ? " and " : ", ")}<a href={`#${b.id}`}>{b.label}</a></span>
          ))}.
        </>
      )}
    </div>
  );
}
