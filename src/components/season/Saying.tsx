import s from "./season.module.css";

/** What people say in Portugal when you play a trick on them at Carnival. */
export const Saying = () => <p className={`${s.countdown} ${s.saying}`} data-only="carnival" lang="pt"><span>É Carnaval,</span> <strong>ninguém leva a mal.</strong></p>;

export const Wish = () => <p className={s.countdown} data-only="easter"><span>Happy</span> <strong>Easter</strong></p>;
