import Link from "next/link";
import { Demo } from "@/components/demos/Demo";
import { Afloat } from "@/components/ui/Afloat";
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
    <div className={s.screen}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export with its own srcset */}
      <img src={asset(`/img/${shot.src}-1600.webp`)} srcSet={`${asset(`/img/${shot.src}-900.webp`)} 900w, ${asset(`/img/${shot.src}-1600.webp`)} 1600w`} sizes="(max-width: 900px) 100vw, 60vw" width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" decoding="async" />
    </div>
  );
}

/** Projects that stand in water of their own colour. */
const water: Record<string, string> = { kalki: "var(--lime)", "ai-lab": "var(--deep)", "smart-home": "var(--foam)", "payment-close": "var(--deep-2)", "skills-profile": "var(--foam)" };

export function Work() {
  return (
    <section id="work" className={s.work} aria-labelledby="work-title">
      <div className="wrap"><Lines text="Six problems I took apart." id="work-title" className={s.heading} /></div>
      {featured.map((p) => (
        <article key={p.slug} className={`${s.project} ${s[p.slug]}`} aria-labelledby={`${p.slug}-title`}>
          {water[p.slug] && <WaveEdge color={water[p.slug]!} />}
          <h3 id={`${p.slug}-title`} className={s.name}><Link href={`/work/${p.slug}/`}><Afloat text={p.name} /></Link></h3>
          <div className={s.grid}>
            <div className={s.head}>
              <p className={s.line} data-rise="">{p.line}</p>
              <div>
                <p className={s.meta} data-rise="">{p.status}. {p.team}. {p.stack.slice(0, 4).join(", ")}.</p>
                <Link className={s.more} href={`/work/${p.slug}/`} aria-label={`Read how it was built: ${p.name}`}>
                  Read how it was built
                  <svg viewBox="0 0 34 14" width="34" height="14" aria-hidden="true"><path d="M0 7h32m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
                </Link>
              </div>
            </div>
            <div className={s.visual}>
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
