import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="wrap" style={{ minHeight: "88svh", display: "grid", alignContent: "center", gap: "1.5rem" }}>
      <h1 style={{ font: "800 var(--h1)/.95 var(--display)", letterSpacing: "-.04em" }}>Out of the pool.</h1>
      <p>There is no page at this address. <Link href="/">Go back to the start</Link>.</p>
    </main>
  );
}
