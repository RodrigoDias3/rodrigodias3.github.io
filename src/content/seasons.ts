/**
 * Festive themes. Each one switches itself on and off by the visitor's date, as
 * "month-day", first and last day included. A range may run over New Year.
 *
 * To add one: add a line here, then style or draw it wherever <html data-season="its id">.
 * To see one out of season, open the site with ?season=its-id, or ?season=none for the plain site.
 * Add &midnight to ?season=newyear to have midnight strike ten seconds after the page opens.
 */
export const seasons = [
  { id: "christmas", from: "12-01", to: "12-29" },
  { id: "newyear", from: "12-30", to: "01-06" },
] as const;

export type Season = (typeof seasons)[number]["id"];

export const greetings: Record<Season, string> = {
  christmas: "Merry Christmas and a happy new year.",
  newyear: "Happy new year.",
};
