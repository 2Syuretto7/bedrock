"use client";

import { useId, type ReactNode } from "react";
import { AlertIcon } from "@/components/ui/icons";
import { BASIC_RULES, DERIVED_RULES, RULE_NAMES, type ProofLine, type Rule } from "@/engine/assess/logic/fitch";
import { pretty } from "@/engine/assess/logic/describe";
import { applyLogicShortcuts } from "@/engine/assess/logic/shortcuts";

/**
 * Proof mode for formal logic, as in Axiom: numbered lines, each with a
 * sentence, a rule and what it cites. Subproofs are indented with a rule
 * down their left side, as in a Fitch proof. Typing "->" gives →, "&" gives
 * ∧, "|" gives ∨ and "~" gives ¬.
 */
export function ProofEditor({
  lines,
  onChange,
  issues = [],
  rules,
  readOnly,
}: {
  lines: ProofLine[];
  onChange: (lines: ProofLine[]) => void;
  issues?: Array<{ line: number; message: string }>;
  rules?: readonly Rule[];
  readOnly?: boolean;
}) {
  const base = useId();
  const allowed = new Set<Rule>(rules ?? [...BASIC_RULES, ...DERIVED_RULES]);
  const last = lines.at(-1);
  const lastDepth = last?.depth ?? 0;
  /**
   * The last line, when nothing is written on it yet. Opening or closing a
   * subproof then moves that line in or out rather than leave it blank above
   * a new one, so a proof that starts with an assumption starts on the line
   * the editor opens with, and no line numbers need changing afterwards.
   */
  const lastBlank =
    last !== undefined && !last.formula.trim() && !last.cites.trim() && (last.rule === "" || last.rule === "AS");

  const update = (i: number, patch: Partial<ProofLine>) =>
    onChange(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const add = (line: ProofLine) => onChange([...lines, line]);
  const place = (line: ProofLine) => (lastBlank ? onChange([...lines.slice(0, -1), line]) : add(line));
  const whole = issues.filter((x) => x.line === 0);

  return (
    <div className="flex flex-col gap-4">
      <ol aria-label="Your proof" className="flex flex-col gap-2">
        {lines.map((line, i) => {
          const n = i + 1;
          const lineIssues = issues.filter((x) => x.line === n);
          const errorId = `${base}-error-${n}`;
          const invalid = lineIssues.length > 0;
          return (
            <li key={i} className="flex items-start gap-2" data-line={n}>
              <span className="w-6 shrink-0 pt-2.5 text-right font-mono text-small text-ink-faint">{n}</span>
              <span aria-hidden="true" className="flex shrink-0 self-stretch">
                {Array.from({ length: line.depth }, (_, d) => (
                  <span key={d} className="ml-1 w-2 border-l border-input" />
                ))}
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-start gap-2">
                <input
                  aria-label={`Line ${n} sentence`}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? errorId : undefined}
                  value={line.formula}
                  readOnly={readOnly}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => {
                    const t = e.currentTarget;
                    const r = applyLogicShortcuts(t.value, t.selectionStart ?? t.value.length);
                    update(i, { formula: r.text });
                    requestAnimationFrame(() => t.setSelectionRange(r.caret, r.caret));
                  }}
                  className={`h-10 min-w-0 flex-[3_1_10rem] rounded-control border border-input bg-transparent px-3 font-mono text-small text-ink aria-invalid:border-error ${
                    line.rule === "AS" ? "border-t-2 border-t-ink-faint" : ""
                  }`}
                />
                <select
                  aria-label={`Line ${n} rule`}
                  aria-invalid={invalid || undefined}
                  value={line.rule}
                  disabled={readOnly}
                  onChange={(e) => update(i, { rule: e.currentTarget.value })}
                  className="h-10 w-20 shrink-0 rounded-control border border-input bg-canvas px-2 font-mono text-small text-ink"
                >
                  <option value="">Rule</option>
                  <optgroup label="Basic">
                    {BASIC_RULES.filter((r) => allowed.has(r)).map((r) => (
                      <option key={r} value={r} title={RULE_NAMES[r]}>
                        {r}
                      </option>
                    ))}
                  </optgroup>
                  {DERIVED_RULES.some((r) => allowed.has(r)) ? (
                    <optgroup label="Derived">
                      {DERIVED_RULES.filter((r) => allowed.has(r)).map((r) => (
                        <option key={r} value={r} title={RULE_NAMES[r]}>
                          {r}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                </select>
                <input
                  aria-label={`Line ${n} cites`}
                  aria-invalid={invalid || undefined}
                  value={line.cites}
                  readOnly={readOnly}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="1, 2-4"
                  onChange={(e) => update(i, { cites: e.currentTarget.value })}
                  className="h-10 w-20 shrink-0 rounded-control border border-input bg-transparent px-2 font-mono text-small text-ink placeholder:text-disabled"
                />
                {readOnly ? null : (
                  <button
                    type="button"
                    aria-label={`Remove line ${n}`}
                    onClick={() => onChange(lines.filter((_, j) => j !== i))}
                    className="h-10 shrink-0 px-2 text-small text-ink-faint transition-colors duration-150 ease-standard hover:text-ink"
                  >
                    Remove
                  </button>
                )}
                {invalid ? (
                  <p id={errorId} className="flex basis-full items-start gap-1.5 text-small text-error">
                    <AlertIcon className="mt-0.5 shrink-0" />
                    <span>{lineIssues.map((x) => x.message).join(" ")}</span>
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      {whole.length > 0 ? (
        <p className="flex items-start gap-1.5 text-small text-error">
          <AlertIcon className="mt-0.5 shrink-0" />
          <span>{whole.map((x) => x.message).join(" ")}</span>
        </p>
      ) : null}
      {readOnly ? null : (
        <div className="flex flex-wrap gap-2">
          <ToolButton onClick={() => add({ depth: lastDepth, formula: "", rule: "", cites: "" })}>Add line</ToolButton>
          <ToolButton onClick={() => place({ depth: lastDepth + 1, formula: "", rule: "AS", cites: "" })}>
            Open subproof
          </ToolButton>
          <ToolButton
            disabled={lastDepth === 0}
            onClick={() => place({ depth: Math.max(0, lastDepth - 1), formula: "", rule: "", cites: "" })}
          >
            Close subproof
          </ToolButton>
        </div>
      )}
      <p className="text-caption text-ink-faint">
        Type <span className="font-mono">-&gt;</span> for →, <span className="font-mono">&amp;</span> for ∧,{" "}
        <span className="font-mono">|</span> for ∨, <span className="font-mono">~</span> for ¬,{" "}
        <span className="font-mono">&lt;-&gt;</span> for ↔ and <span className="font-mono">_|_</span> for ⊥. Cite
        subproofs as ranges, such as 3-5.
      </p>
    </div>
  );
}

function ToolButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-8 rounded-control border border-input px-3 text-small text-ink-secondary transition-colors duration-150 ease-standard hover:text-ink disabled:text-disabled disabled:hover:text-disabled"
    >
      {children}
    </button>
  );
}

/** A finished Fitch proof, line by line, for a worked solution. */
export function ProofView({ lines, label = "A model proof" }: { lines: ProofLine[]; label?: string }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-1 overflow-x-auto font-mono text-small text-ink">
      {lines.map((line, i) => (
        <li key={i} className="flex items-baseline gap-2">
          <span className="w-6 shrink-0 text-right text-ink-faint">{i + 1}</span>
          <span aria-hidden="true" className="flex shrink-0 self-stretch">
            {Array.from({ length: line.depth }, (_, d) => (
              <span key={d} className="ml-1 w-2 border-l border-input" />
            ))}
          </span>
          <span className="min-w-0 flex-1 whitespace-nowrap">{pretty(line.formula)}</span>
          <span className="shrink-0 whitespace-nowrap text-ink-secondary">
            {line.rule}
            {line.cites.trim() ? ` ${line.cites.trim()}` : ""}
          </span>
        </li>
      ))}
    </ol>
  );
}
