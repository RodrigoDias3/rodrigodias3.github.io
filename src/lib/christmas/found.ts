import { useSyncExternalStore } from "react";

/** The five baubles, each hanging in the section it is named after. */
export const baubles = [
  { id: "about", label: "About", colour: "#d3202e" },
  { id: "work", label: "Work", colour: "#f2cd2e" },
  { id: "journey", label: "Journey", colour: "#04704d" },
  { id: "tools", label: "Tools", colour: "#edf1e6" },
  { id: "beyond", label: "Beyond", colour: "#1f6fb2" },
] as const;
export type BaubleId = (typeof baubles)[number]["id"];

// Kept in this browser only, and started again every winter.
const winter = () => new Date(Date.now() - 200 * 864e5).getFullYear();
const none: readonly BaubleId[] = [];
let found: readonly BaubleId[] | undefined;
const listeners = new Set<() => void>();

const read = () => {
  if (found) return found;
  try {
    found = (JSON.parse(localStorage.getItem(`baubles-${winter()}`) ?? "[]") as BaubleId[]).filter((id) => baubles.some((b) => b.id === id));
  } catch {
    found = none;
  }
  return found;
};

export function collect(id: BaubleId) {
  if (read().includes(id)) return;
  found = [...read(), id];
  try {
    localStorage.setItem(`baubles-${winter()}`, JSON.stringify(found));
  } catch {
    // Private windows may refuse. The tree still works until the page closes.
  }
  listeners.forEach((l) => l());
}

export const useFound = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), read, () => none);
