import { useSyncExternalStore } from "react";

/**
 * Things hidden around the page. What a visitor has found is kept in their own browser
 * only, and starts again every winter.
 */
function hunt<const Id extends string>(name: string, ids: readonly Id[]) {
  const key = `${name}-${new Date(Date.now() - 200 * 864e5).getFullYear()}`;
  const none: readonly Id[] = [];
  let found: readonly Id[] | undefined;
  const listeners = new Set<() => void>();
  const read = () => {
    if (found) return found;
    try {
      const kept = JSON.parse(localStorage.getItem(key) ?? "[]") as Id[];
      found = kept.filter((id) => ids.includes(id));
    } catch {
      found = none;
    }
    return found;
  };
  const listen = (l: () => void) => {
    listeners.add(l);
    return () => void listeners.delete(l);
  };
  return {
    /** The latest is last. Collecting something again makes it the latest. */
    collect(id: Id) {
      found = [...read().filter((other) => other !== id), id];
      try {
        localStorage.setItem(key, JSON.stringify(found));
      } catch {
        // Private windows may refuse. It still works until the page closes.
      }
      listeners.forEach((l) => l());
    },
    useFound: () => useSyncExternalStore(listen, read, () => none),
  };
}

/** Christmas: five baubles, each hanging in the section it is named after. */
export const baubles = [
  { id: "about", label: "About", colour: "#d3202e" },
  { id: "work", label: "Work", colour: "#f2cd2e" },
  { id: "journey", label: "Journey", colour: "#04704d" },
  { id: "tools", label: "Tools", colour: "#edf1e6" },
  { id: "beyond", label: "Beyond", colour: "#1f6fb2" },
] as const;
export type Place = (typeof baubles)[number]["id"];
const places = baubles.map((b) => b.id);
export const { collect: collectBauble, useFound: useBaubles } = hunt("baubles", places);

/** New Year: the twelve raisins eaten at midnight in Portugal, in five bunches. */
export const bunches: Record<Place, number> = { about: 2, work: 3, journey: 2, tools: 2, beyond: 3 };
export const { collect: collectBunch, useFound: useBunches } = hunt("raisins", places);
export const raisins = (found: readonly Place[]) => found.reduce((n, id) => n + bunches[id], 0);

/** Carnival: five masks. The ball wears the latest one. */
export const masks: Record<Place, string> = { about: "careto", work: "columbina", journey: "cat", tools: "pierrot", beyond: "sun" };
export const { collect: wearMask, useFound: useMasks } = hunt("masks", places);
export const parade = () => dispatchEvent(new Event("festive:parade"));

/** Easter: five eggs. Each hatches a duckling, and gives a colour to paint with. */
export const eggs: Record<Place, { name: string; colour: string }> = {
  about: { name: "pink", colour: "#ff5f9e" },
  work: { name: "yellow", colour: "#ffc21a" },
  journey: { name: "blue", colour: "#2f8bff" },
  tools: { name: "green", colour: "#1fb866" },
  beyond: { name: "violet", colour: "#8d63ff" },
};
export const { collect: hatchEgg, useFound: useEggs } = hunt("eggs", places);

/** Everything goes off at once: at midnight, when the clock is full, with the parade, and when all eggs have hatched. */
export const finale = () => dispatchEvent(new Event("festive:finale"));
/** The year being welcomed: next year in December, this year in January. */
export const newYear = () => new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0);
