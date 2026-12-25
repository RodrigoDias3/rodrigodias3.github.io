/**
 * Festive themes. Each one switches itself on and off by the visitor's date, first and last
 * day included: either as "month-day", which may run over New Year, or as days counted from
 * Easter Sunday, for the feasts that move with it.
 *
 * To add one: add a line here, then style or draw it wherever <html data-season="its id">.
 * To see one out of season, open the site with ?season=its-id, or ?season=none for the plain site.
 * Add &midnight to ?season=newyear to have midnight strike ten seconds after the page opens,
 * &parade to ?season=carnival to see the parade without finding the masks, and &ducklings to
 * ?season=easter to see all five ducklings.
 */
export const seasons = [
  { id: "christmas", from: "12-01", to: "12-29" },
  { id: "newyear", from: "12-30", to: "01-06" },
  // From the Friday before to Carnival Tuesday.
  { id: "carnival", from: -51, to: -47 },
  // From Palm Sunday to Easter Sunday.
  { id: "easter", from: -7, to: 0 },
] as const;

export type Season = (typeof seasons)[number]["id"];

export const greetings: Record<Season, string> = {
  christmas: "Merry Christmas and a happy new year.",
  newyear: "Happy new year.",
  carnival: "It’s Carnival, nobody takes offence.",
  easter: "Happy Easter.",
};
