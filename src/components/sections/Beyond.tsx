import { Bauble } from "@/components/season/Bauble";
import { Egg } from "@/components/season/Egg";
import { Mask } from "@/components/season/Mask";
import { Raisins } from "@/components/season/Raisins";
import { Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { beyond } from "@/content/site";
import { asset, largest, srcSet } from "@/lib/asset";
import { Records } from "./Records";
import s from "./beyond.module.css";

const sizes = ["(max-width: 800px) 50vw, 28vw", "(max-width: 800px) 64vw, 38vw"];

export function Beyond() {
  return (
    <section id="beyond" className={s.beyond} aria-labelledby="beyond-title">
      <WaveEdge color="var(--deep-2)" />
      <Bauble id="beyond" />
      <Raisins id="beyond" />
      <Mask id="beyond" />
      <Egg id="beyond" />
      <div className={`wrap ${s.top}`}>
        <div className={s.story}>
          <Lines text={beyond.heading} id="beyond-title" className={s.heading} />
          <p data-rise="">{beyond.polo}</p>
        </div>
        <div className={s.side}>
          {/* eslint-disable-next-line @next/next/no-img-element -- vector file */}
          <img className={s.crest} src={asset(beyond.crest.src)} width={164} height={228} alt={beyond.crest.alt} data-rise="" data-cutout="" />
          <div className={s.players}>
            {beyond.players.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- static export with its own srcset
              <img key={p.src} data-cutout="" className={s[p.src]} src={largest(p.src, p.widths)} srcSet={srcSet(p.src, p.widths)} sizes={sizes[i]} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </div>
      <div className={s.pool}><WaveEdge color="var(--lime)" /></div>
      <div className={s.more}>
        <WaveEdge color="var(--deep-2)" />
        <div className={`wrap ${s.gallery}`}>
          <Photo id="shot" sizes="(max-width: 800px) 92vw, 62vw" className={s.shot} />
          <Photo id="water" sizes="(max-width: 800px) 46vw, 32vw" className={s.water} />
          <Photo id="swim" sizes="(max-width: 800px) 46vw, 40vw" className={s.swim} />
          <Photo id="duel" sizes="(max-width: 800px) 92vw, 32vw" className={s.duel} />
          <Photo id="huddle" sizes="(max-width: 800px) 92vw, 46vw" className={s.huddle} />
        </div>
        <Records text={beyond.music} />
      </div>
    </section>
  );
}
