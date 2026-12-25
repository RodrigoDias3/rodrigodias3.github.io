import { Bauble } from "@/components/season/Bauble";
import { Egg } from "@/components/season/Egg";
import { Mask } from "@/components/season/Mask";
import { Raisins } from "@/components/season/Raisins";
import { Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { about } from "@/content/site";
import { Team } from "./Team";
import s from "./about.module.css";

const sizes = { graduation: "(max-width: 760px) 80vw, 36vw", event: "(max-width: 760px) 88vw, 42vw" };

export function About() {
  return (
    <section id="about" className={s.about} aria-labelledby="about-title">
      <Bauble id="about" />
      <Raisins id="about" />
      <Mask id="about" />
      <Egg id="about" />
      <div className="wrap"><Lines text={about.heading} id="about-title" className={s.heading} /></div>
      {about.chapters.map((c) => (
        <div key={c.title} className={`${s.chapter} ${"photo" in c ? s[c.photo] : s.plain}`}>
          {"photo" in c && <Photo id={c.photo} sizes={sizes[c.photo]} className={s.photo} />}
          <div className={s.text}>
            <h3 data-rise="">{c.title}</h3>
            <p data-rise="">{c.body}</p>
          </div>
        </div>
      ))}
      <Team />
    </section>
  );
}
