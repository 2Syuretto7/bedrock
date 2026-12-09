import type { HTMLAttributes, ReactNode } from "react";

/**
 * Mono uppercase metadata label, such as "LAB · SAMPLE QUESTION · 10 MIN". As in Axiom.
 * Other attributes, such as a role, go on the label itself, so nothing wraps it.
 */
export function Eyebrow({
  children,
  className = "",
  as: Tag = "p",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: "p" | "span" | "div";
} & Omit<HTMLAttributes<HTMLElement>, "children" | "className">) {
  return (
    <Tag
      data-part="eyebrow"
      {...rest}
      className={`font-mono text-mono-label text-ink-faint uppercase ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
