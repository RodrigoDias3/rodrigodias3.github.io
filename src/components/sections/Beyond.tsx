import { Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { beyond } from "@/content/site";
import { largest, srcSet } from "@/lib/asset";
import { LaneRopes } from "./LaneRopes";
import s from "./beyond.module.css";

const sizes = ["40vw", "(max-width: 800px) 96vw, 58vw"];

export function Beyond() {
  return (
    <section id="beyond" className={s.beyond} aria-labelledby="beyond-title">
      <WaveEdge color="var(--deep-2)" />
      <div className={`wrap ${s.top}`}>
        <Lines text={beyond.heading} id="beyond-title" className={s.heading} />
        {beyond.players.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- static export with its own srcset
          <img key={p.src} className={s[p.src]} src={largest(p.src, p.widths)} srcSet={srcSet(p.src, p.widths)} sizes={sizes[i]} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" />
        ))}
      </div>
      <div className={`on-lime ${s.pool}`}>
        <WaveEdge color="var(--lime)" />
        <div className={`wrap ${s.poolText}`}>
          <div className={s.story}>
            <p>{beyond.polo}</p>
            <Photo id="swim" sizes="50vw" className={s.swim} />
          </div>
          <Photo id="duel" sizes="(max-width: 800px) 100vw, 44vw" className={s.duel} />
        </div>
      </div>
      <Photo id="shot" sizes="100vw" className={s.shot} />
      <LaneRopes text={beyond.music} />
    </section>
  );
}
