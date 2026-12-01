import type { ReactNode } from "react";

/** A short piece of code in the lesson's text, dark in both themes like the editor. */
export function CodeBlock({ children, label }: { children: string; label?: ReactNode }) {
  return (
    <figure className="flex flex-col gap-2">
      {label ? <figcaption className="font-mono text-mono-label text-ink-faint uppercase">{label}</figcaption> : null}
      <pre
        tabIndex={0}
        className="dark overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
      >
        <code>{children}</code>
      </pre>
    </figure>
  );
}

/** Code in a sentence. */
export function Code({ children }: { children: ReactNode }) {
  return <code className="border border-hairline bg-raised px-1 font-mono text-[0.9em] text-ink">{children}</code>;
}
