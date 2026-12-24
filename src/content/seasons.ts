/**
 * Festive themes. Each one switches itself on and off by the visitor's date, as
 * "month-day", first and last day included. A range may run over New Year.
 *
 * To add one: add a line here, then style or draw it wherever <html data-season="its id">.
 * To see one out of season, open the site with ?season=its-id, or ?season=none for the plain site.
 */
export const seasons = [{ id: "christmas", from: "12-01", to: "01-06" }] as const;

export type Season = (typeof seasons)[number]["id"];

export const greetings: Record<Season, string> = {
  christmas: "Merry Christmas and a happy new year.",
};
