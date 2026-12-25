import Link from "next/link";
import { Demo } from "@/components/demos/Demo";
import { Bauble } from "@/components/season/Bauble";
import { Egg } from "@/components/season/Egg";
import { Mask } from "@/components/season/Mask";
import { Raisins } from "@/components/season/Raisins";
import { Lines } from "@/components/ui/Lines";
import { Phones } from "@/components/ui/Phones";
import { featured, type Project } from "@/content/projects";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { asset } from "@/lib/asset";
import { SmallWorks } from "./SmallWorks";
import s from "./work.module.css";

function Visual({ p }: { p: Project }) {
  if (p.slug === "kalki") return <Phones shots={p.shots} />;
  if (p.demo) return <Demo id={p.demo.id} />;
  const shot = p.shots[0];
  if (!shot) return null;
  return (
    <div className={s.screen} data-snow="">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export with its own srcset */}
      <img src={asset(`/img/${shot.src}-1600.webp`)} srcSet={`${asset(`/img/${shot.src}-900.webp`)} 900w, ${asset(`/img/${shot.src}-1600.webp`)} 1600w`} sizes="(max-width: 900px) 100vw, 60vw" width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" decoding="async" />
    </div>
  );
}

export function Work() {
  return (
    <section id="work" className={s.work} aria-labelledby="work-title">
      <WaveEdge color="var(--deep)" />
      <Bauble id="work" />
      <Raisins id="work" />
      <Mask id="work" />
      <Egg id="work" />
      <div className="wrap"><Lines text="Six problems I took apart." id="work-title" className={s.heading} /></div>
      {featured.map((p) => (
        <article key={p.slug} className={`${s.project} ${s[p.slug]}`} data-foam={p.slug === "smart-home" || p.slug === "skills-profile" ? "" : undefined} aria-labelledby={`${p.slug}-title`}>
          {(p.slug === "smart-home" || p.slug === "skills-profile") && <WaveEdge color="var(--foam)" />}
          <div className={`wrap ${s.grid}`}>
            <header className={s.head}>
              <h3 id={`${p.slug}-title`}><Link href={`/work/${p.slug}/`}>{p.name}</Link></h3>
              <p className={s.line} data-rise="">{p.line}</p>
              <p className={s.meta} data-rise="">{p.status}. {p.team}. {p.stack.slice(0, 4).join(", ")}.</p>
              <Link className={s.more} href={`/work/${p.slug}/`} aria-label={`Read how it was built: ${p.name}`}>
                Read how it was built
                <svg viewBox="0 0 34 14" width="34" height="14" aria-hidden="true"><path d="M0 7h32m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
              </Link>
            </header>
            <div className={s.visual} data-dry="">
              {p.slug !== "kalki" && p.demo && <p className={s.hint}><strong>{p.demo.title.replace(/([^?])$/, "$1.")}</strong> {p.demo.body}</p>}
              <Visual p={p} />
            </div>
          </div>
        </article>
      ))}
      <SmallWorks />
    </section>
  );
}
