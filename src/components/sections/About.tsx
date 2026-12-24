import { Photo } from "@/components/ui/Photo";
import { about } from "@/content/site";
import { Lane } from "./Lane";
import { Team } from "./Team";
import s from "./about.module.css";

export function About() {
  return (
    <section id="about" className={s.about} aria-labelledby="about-title">
      <Lane>
        <div className={`${s.panel} ${s.opening}`}>
          <h2 id="about-title" className={s.heading} data-moves="">{about.heading}</h2>
        </div>
        {about.chapters.map((c) => (
          <div key={c.title} className={`${s.panel} ${"photo" in c ? s[c.photo] : s.last}`}>
            <div className={s.scene} data-moves="">
              <h3 className={s.word}>
                <span className="sr">{c.title}</span>
                <span aria-hidden="true">{[...c.title].map((l, i) => (l === " " ? " " : <i key={i} data-floats="letter">{l}</i>))}</span>
              </h3>
              {"photo" in c && <div className={s.person} data-floats="person"><Photo id={c.photo} sizes="(max-width: 760px) 90vw, 50vw" /></div>}
            </div>
            <p className={s.text} data-moves="">{c.body}</p>
          </div>
        ))}
      </Lane>
      <Team />
    </section>
  );
}
