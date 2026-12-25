import { seasons, type Season } from "@/content/seasons";

/** Runs in the page before the first paint, so it is plain text and uses nothing from outside. */
export const seasonScript = `(function(list){
  var d = new Date(), y = d.getFullYear(), day = ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  // Easter Sunday in the Gregorian calendar.
  var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  var l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  var past = Math.round((Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1)) / 864e5);
  var asked = new URLSearchParams(location.search).get("season");
  var now = list.filter(function (s) {
    if (asked) return s.id === asked;
    if (typeof s.from === "number") return past >= s.from && past <= s.to;
    return s.from <= s.to ? day >= s.from && day <= s.to : day >= s.from || day <= s.to;
  })[0];
  if (now) document.documentElement.dataset.season = now.id;
})(${JSON.stringify(seasons)})`;

export const isSeason = (id: Season) => document.documentElement.dataset.season === id;
