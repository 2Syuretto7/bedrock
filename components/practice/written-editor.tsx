"use client";

import "katex/dist/katex.min.css";
import { useDeferredValue, useMemo } from "react";
import { numberLines } from "@/engine/assess/rubric";
import { renderMarkdown } from "@/lib/markdown";

/** One line of a proof, typeset: Markdown with $maths$, without the paragraph around it. */
export function renderInline(line: string): string {
  return renderMarkdown(line)
    .trim()
    .replace(/^<p>([\s\S]*)<\/p>$/, "$1");
}

/**
 * Where a proof is written, as in Axiom: words, with maths between dollar
 * signs, and a preview underneath, line by line and numbered as the grader
 * will see them. Blank lines are left out of the numbering.
 */
export function WrittenEditor({
  id,
  value,
  onChange,
  readOnly = false,
  invalid = false,
  describedBy,
  onSubmit,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** Ctrl+Enter, or Cmd+Enter: check it. Enter alone starts a new line. */
  onSubmit?: () => void;
}) {
  const deferred = useDeferredValue(value);
  const lines = useMemo(() => numberLines(deferred).map(renderInline), [deferred]);
  const hintId = `${id}-hint`;

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="block font-mono text-mono-label text-ink-faint uppercase">
        Your proof
      </label>
      <textarea
        id={id}
        rows={8}
        value={value}
        readOnly={readOnly}
        spellCheck
        aria-invalid={invalid || undefined}
        aria-describedby={[hintId, describedBy].filter(Boolean).join(" ")}
        onChange={(e) => onChange(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onSubmit?.();
          }
        }}
        placeholder="Write in words, with maths between dollar signs: $x^2 \ge 0$"
        className="block min-h-40 w-full resize-y border border-input bg-transparent px-3 py-2.5 font-mono text-small text-ink transition-colors placeholder:text-ink-faint hover:border-control-hover aria-invalid:border-error"
      />
      <p id={hintId} className="text-small text-ink-faint">
        One step to a line, with its reason. Maths between $ signs, such as $2k + 1$.
      </p>
      <section aria-label="Preview" className="border-t border-hairline pt-3">
        <p className="font-mono text-mono-label text-ink-faint uppercase">Preview</p>
        <ol className="mt-2 flex min-h-6 flex-col gap-1">
          {lines.map((line, i) => (
            <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 text-body text-ink">
              <span className="pt-0.5 font-mono text-small text-ink-faint">{i + 1}</span>
              {/* renderMarkdown escapes raw HTML and runs KaTeX without trust. */}
              <span className="min-w-0 break-words" dangerouslySetInnerHTML={{ __html: line }} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
