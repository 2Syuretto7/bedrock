"use client";

import "katex/dist/katex.min.css";
import { useDeferredValue, useMemo } from "react";
import { readProof } from "@/engine/assess/proof-text";
import { renderStep } from "@/lib/proof-html";

/**
 * Where a proof is written, as in Axiom: words, with maths between dollar
 * signs, and a preview underneath, typeset and numbered as the grader will
 * see them. Blank lines are left out of the numbering. LaTeX written as in a
 * document is typeset too: a display over several lines is one step, and a
 * preamble is left out (`readProof` in `engine/assess/proof-text.ts`).
 */
export function WrittenEditor({
  id,
  value,
  onChange,
  readOnly = false,
  invalid = false,
  describedBy,
  onSubmit,
  label = "Your proof",
  rows = 8,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** Ctrl+Enter, or Cmd+Enter: check it. Enter alone starts a new line. */
  onSubmit?: () => void;
  /** What the field is called, such as "Your answer to part 2" on a capstone. */
  label?: string;
  rows?: number;
}) {
  const deferred = useDeferredValue(value);
  const lines = useMemo(() => {
    const { steps, macros } = readProof(deferred);
    return steps.map((step) => renderStep(step, macros));
  }, [deferred]);
  const hintId = `${id}-hint`;

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="block font-mono text-mono-label text-ink-faint uppercase">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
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
        className="block min-h-40 w-full resize-y border border-input bg-transparent px-3 py-2.5 font-mono text-small text-ink placeholder:text-disabled aria-invalid:border-error"
      />
      <p id={hintId} className="text-caption text-ink-faint">
        One step to a line, with its reason. Maths between $ signs, such as $2k + 1$, or in LaTeX, where a display such
        as \[ … \] is one step.
      </p>
      <section aria-label="Preview" className="border-t border-hairline pt-3">
        <p className="font-mono text-mono-label text-ink-faint uppercase">Preview</p>
        <ol className="mt-2 flex min-h-6 flex-col gap-1">
          {lines.map((line, i) => (
            <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 text-body text-ink">
              <span className="pt-0.5 font-mono text-small text-ink-faint">{i + 1}</span>
              {/* renderStep escapes raw HTML and runs KaTeX without trust. */}
              <span className="min-w-0 break-words [&_strong]:font-medium" dangerouslySetInnerHTML={{ __html: line }} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
