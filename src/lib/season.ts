import { seasons, type Season } from "@/content/seasons";

/** Runs in the page before the first paint, so it is plain text and uses nothing from outside. */
export const seasonScript = `(function(list){
  var d = new Date(), day = ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  var asked = new URLSearchParams(location.search).get("season");
  var now = list.filter(function (s) {
    if (asked) return s.id === asked;
    return s.from <= s.to ? day >= s.from && day <= s.to : day >= s.from || day <= s.to;
  })[0];
  if (now) document.documentElement.dataset.season = now.id;
})(${JSON.stringify(seasons)})`;

export const isSeason = (id: Season) => document.documentElement.dataset.season === id;
