import type { Shot } from "@/content/projects";
import { asset } from "@/lib/asset";
import s from "./phones.module.css";

export function Phones({ shots, captions = false }: { shots: Shot[]; captions?: boolean }) {
  return (
    <div className={s.phones} data-captions={captions || undefined} role="group" aria-label="Screens of the app" tabIndex={0}>
      {shots.map((shot) => (
        <figure key={shot.src}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
          <img src={asset(`/img/${shot.src}-603.webp`)} width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" decoding="async" data-snow="" />
          {captions && shot.caption && <figcaption>{shot.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
