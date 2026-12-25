import { hero, photos, site } from "@/content/site";
import { largest, srcSet } from "@/lib/asset";
import { Countdown } from "@/components/season/Countdown";
import { Saying, Wish } from "@/components/season/Saying";
import { HeroWater } from "./HeroWater";
import s from "./hero.module.css";

/**
 * The page works without the simulation: this markup and CSS already show the name
 * cut by the waterline. HeroWater then draws the same scene, moving, on top.
 */
export function Hero() {
  const [first, last] = site.name.split(" ");
  const p = photos.portrait;
  return (
    <section className={s.hero} id="top" aria-label="Introduction">
      <div className={s.stage} data-hero-stage>
        <div className={s.pool} data-hero-pool aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into the water by size and position */}
        <img
          className={s.portrait}
          data-hero-portrait
          data-cutout=""
          src={largest(p.src, p.widths)}
          srcSet={srcSet(p.src, p.widths)}
          sizes="(max-width: 760px) 90vw, 46vw"
          width={p.width}
          height={p.height}
          alt={p.alt}
          fetchPriority="high"
        />
        <h1 className={s.name} data-hero-name>
          <span>{first}</span> <span>{last}</span>
        </h1>
        <HeroWater />
        <Countdown />
        <Saying />
        <Wish />
        <div className={s.words} data-hero-words="">
          <p className={s.role}>{hero.role}</p>
          <div className={s.now}>
            <p>{hero.now}</p>
            <a href="#work" className={s.cta}>
              {hero.cta}
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
