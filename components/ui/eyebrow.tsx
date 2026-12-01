import type { ReactNode } from "react";

/** Mono uppercase metadata label, such as "LAB · SAMPLE QUESTION · 10 MIN". As in Axiom. */
export function Eyebrow({
  children,
  className = "",
  as: Tag = "p",
}: {
  children: ReactNode;
  className?: string;
  as?: "p" | "span" | "div";
}) {
  return (
    <Tag data-part="eyebrow" className={`font-mono text-mono-label text-ink-faint uppercase ${className}`.trim()}>
      {children}
    </Tag>
  );
}
