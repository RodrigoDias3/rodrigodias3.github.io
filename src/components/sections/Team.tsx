import { Lines } from "@/components/ui/Lines";
import { Photo } from "@/components/ui/Photo";
import { WaveEdge } from "@/components/ui/WaveEdge";
import { team } from "@/content/site";
import s from "./team.module.css";

/** Where Rodrigo is now, given the whole width: the team photograph with the water rising in front of it. */
export function Team() {
  return (
    <div className={s.team}>
      <div className="wrap"><Photo id="jdc" sizes="(max-width: 800px) 92vw, 76vw" className={s.photo} /></div>
      <div className={`on-lime ${s.water}`}>
        <WaveEdge color="var(--lime)" />
        <div className={`wrap ${s.grid}`}>
          <Lines text={team.heading} className={s.heading} />
          <div className={s.text}>
            <p data-rise="">{team.body}</p>
            <p data-rise="">{team.role}</p>
            <a href={team.link.href}>{team.link.label}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
