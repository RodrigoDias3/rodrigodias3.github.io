import type { CSSProperties } from "react";

/** A heading whose words come up one after another. Read as one sentence by screen readers. */
export function Lines({ text, as: Tag = "h2", className, id }: { text: string; as?: "h1" | "h2" | "p"; className?: string; id?: string }) {
  return (
    <Tag className={className} id={id} data-lines="">
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <span key={i}>
            <span className="line" style={{ "--i": i } as CSSProperties}><span>{word}</span></span>{" "}
          </span>
        ))}
      </span>
    </Tag>
  );
}
