import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Demo } from "@/components/demos/Demo";
import { Afloat } from "@/components/ui/Afloat";
import { Phones } from "@/components/ui/Phones";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { bySlug, projects } from "@/content/projects";
import { asset } from "@/lib/asset";
import s from "./case.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = bySlug((await params).slug);
  return p ? { title: p.name, description: p.summary, openGraph: { title: p.name, description: p.summary } } : {};
}

export default async function Case({ params }: Props) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length]!;
  const facts = [["Status", p.status], ["Year", p.year], ["Team", p.team], ["Built with", p.stack.join(", ")]] as const;

  return (
    <main id="content" tabIndex={-1} style={{ outline: "none" }}>
      <header className={`wrap ${s.head}`}>
        <Link href="/#work" className={s.back}>All work</Link>
        <h1 className={s.title}><Afloat text={p.name} /></h1>
        <p className={s.line} data-rise="">{p.line}</p>
        <dl className={s.facts}>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {p.links.length > 0 && <p className={s.links}>{p.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</p>}
      </header>

      <div className={`wrap ${s.intro}`}>
        <section><h2>The problem</h2><p data-rise="">{p.problem}</p></section>
        <section><h2>My part</h2><p data-rise="">{p.role}</p></section>
      </div>

      {p.shots.length > 0 && (
        <div className={`${s.shots} ${p.phones ? "wrap" : ""}`}>
          {p.phones ? <Phones shots={p.shots} captions /> : p.shots.map((shot) => (
            <figure key={shot.src}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
              <img src={asset(`/img/${shot.src}-${shot.width}.webp`)} width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" />
            </figure>
          ))}
        </div>
      )}

      {p.demo && (
        <section className={`wrap ${s.demo}`} aria-labelledby="demo-title">
          <div className={s.demoText}><h2 id="demo-title">{p.demo.title}</h2><p>{p.demo.body}</p></div>
          <Demo id={p.demo.id} />
        </section>
      )}

      <section className={`on-light ${s.choices}`} aria-labelledby="choices-title">
        <WaveEdge color="var(--foam)" />
        <div className="wrap">
          <h2 id="choices-title">The choices that shaped it</h2>
          <div className={s.list}>{p.decisions.map((d) => <div key={d.title} data-rise=""><h3>{d.title}</h3><p>{d.body}</p></div>)}</div>
          <div className={s.outcome}><h2>Where it ended up</h2><p>{p.outcome}</p></div>
        </div>
      </section>

      <Link href={`/work/${next.slug}/`} className={`on-lime ${s.next}`}>
        <WaveEdge color="var(--lime)" />
        <span className="wrap"><span>Next</span><strong><Afloat text={next.name} /></strong><span>{next.line}</span></span>
      </Link>
    </main>
  );
}
