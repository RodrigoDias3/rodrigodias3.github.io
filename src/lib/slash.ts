/** The slash commands of AI Lab, resolved with the same rules as its Python backend. */
export type Pin = "fast" | "main" | "code";
type Command = { kind: "info" | "clear" | "pin" | "action" | "style"; what: string; pin?: Pin; says?: string; temperature?: number; not?: string[] };

export const models: Record<Pin, { name: string; job: string }> = {
  fast: { name: "llama3.1 8b", job: "Greetings, quick answers, and choosing who replies" },
  main: { name: "qwen 14b", job: "Reasoning, writing and everything in between" },
  code: { name: "deepseek-coder-v2 16b", job: "Anything that involves code" },
};

export const commands: Record<string, Command> = {
  fast: { kind: "pin", pin: "fast", what: "Force the fast model" },
  deep: { kind: "pin", pin: "main", what: "Force the main reasoning model" },
  code: { kind: "pin", pin: "code", what: "Force the coding model" },
  short: { kind: "style", what: "Ask for a brief answer", says: "Keep the response brief and concise.", not: ["long"] },
  long: { kind: "style", what: "Ask for a detailed answer", says: "Provide a detailed and thorough response.", not: ["short"] },
  bullets: { kind: "style", what: "Ask for bullet points", says: "Format the response as bullet points." },
  eli5: { kind: "style", what: "Explain it very simply", says: "Explain in very simple terms, as if to a curious 5-year-old." },
  creative: { kind: "style", what: "High temperature", temperature: 0.9, not: ["precise", "temp"] },
  precise: { kind: "style", what: "Low temperature", temperature: 0.1, not: ["creative", "temp"] },
  temp: { kind: "style", what: "Set the temperature", not: ["creative", "precise"] },
  explain: { kind: "action", what: "Explain the last answer more simply" },
  improve: { kind: "action", what: "Refine the last answer" },
  retry: { kind: "action", what: "Run the last message again" },
  summarize: { kind: "action", what: "Summarise the whole conversation" },
  clear: { kind: "clear", what: "Stop sending earlier messages to the model" },
  context: { kind: "info", what: "Show exactly what the model receives" },
  help: { kind: "info", what: "List the commands" },
};

export type Plan = { model: Pin | "router" | null; title: string; why: string; sent: string[]; used: string[] };

export function resolve(text: string): Plan {
  const used: string[] = [], rest: string[] = [];
  let given: string | undefined;
  const words = text.split(/\s+/).filter(Boolean);
  const isCommand = (w?: string) => Boolean(w?.startsWith("/") && commands[w.slice(1).toLowerCase()]);
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    if (!isCommand(w)) { rest.push(w); continue; }
    const name = w.slice(1).toLowerCase();
    if (!used.includes(name)) used.push(name);
    if (name === "temp" && words[i + 1] && !isCommand(words[i + 1])) given = words[++i];
  }
  const payload = rest.join(" ");
  const of = (kind: Command["kind"]) => used.filter((c) => commands[c]!.kind === kind);
  const stop = (why: string): Plan => ({ model: null, title: "Not sent.", why, sent: [], used });
  const silent = (title: string, why: string): Plan => ({ model: null, title, why, sent: [], used });

  if (of("info").length) return silent("No model needed.", "The backend answers this one by itself, whatever else is in the message.");
  const pins = of("pin"), actions = of("action"), styles = of("style");
  const list = (names: string[]) => names.map((n) => `/${n}`).join(" and ");
  if (pins.length > 1) return stop(`${list(pins)} each force a different model. Pick one.`);
  if (actions.length > 1) return stop(`${list(actions)} can’t run in the same message. Pick one.`);
  for (const c of styles) {
    const other = commands[c]!.not?.find((n) => styles.includes(n));
    if (other) return stop(`/${c} and /${other} contradict each other. Pick one.`);
  }
  const heat = given === undefined ? NaN : Number(given);
  if (styles.includes("temp") && !(heat >= 0 && heat <= 2)) return stop("/temp needs a value from 0 to 2, such as /temp 0.8.");
  if (!payload && !actions.length) {
    if (used.includes("clear")) return silent("Context cleared.", "Earlier messages stay on screen, but no model sees them again.");
    return stop(styles.length ? "A style command needs a message after it." : "There is no message yet.");
  }

  const sent = styles.flatMap((c) => commands[c]!.says ?? []);
  const temperature = styles.includes("temp") ? heat : styles.map((c) => commands[c]!.temperature).find((t) => t !== undefined);
  if (temperature !== undefined) sent.push(`Temperature ${temperature}`);
  if (used.includes("clear")) sent.push("Earlier messages left out");
  if (actions[0] === "summarize") return { model: "main", title: `${models.main.name} answers.`, why: "Summaries of a conversation always go to the main model.", sent: [], used };
  const pin = pins[0] && commands[pins[0]]!.pin!;
  if (pin) return { model: pin, title: `${models[pin].name} answers.`, why: `/${pins[0]} decided, so the router is skipped.`, sent, used };
  if (!actions.length && payload.length < 20) return { model: "fast", title: `${models.fast.name} answers.`, why: "A first message under 20 characters goes straight to the fast model.", sent, used };
  return { model: "router", title: "The router decides.", why: `${models.fast.name} reads the message first and names the model that should answer it.`, sent, used };
}
