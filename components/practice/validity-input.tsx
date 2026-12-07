"use client";

import { parseFormula, printFormula } from "@/engine/assess/logic/formula";
import { letters } from "@/engine/assess/logic/truth-table";
import { Segmented, TRUTH } from "./segmented";

export type ValidityDraft = { valid: boolean | null; row: Record<string, boolean | null> };

/** Valid or invalid; if invalid, a row of truth values that shows it, as in Axiom. */
export function ValidityInput({
  premises,
  conclusion,
  value,
  onChange,
  disabled,
}: {
  premises: string[];
  conclusion: string;
  value: ValidityDraft;
  onChange: (value: ValidityDraft) => void;
  disabled?: boolean;
}) {
  const names = letters(...premises.map(parseFormula), parseFormula(conclusion));
  return (
    <div className="flex flex-col gap-5">
      <ol aria-label="The argument" className="flex flex-col gap-1 font-mono text-small text-ink">
        {premises.map((p, i) => (
          <li key={i}>
            <span className="mr-3 text-ink-faint">{i + 1}.</span>
            {printFormula(parseFormula(p))}
          </li>
        ))}
        <li className="border-t border-hairline pt-1">
          <span className="mr-3 text-ink-faint">So</span>
          {printFormula(parseFormula(conclusion))}
        </li>
      </ol>
      <Segmented
        label="The argument is"
        options={[
          { value: "valid", text: "Valid", name: "valid" },
          { value: "invalid", text: "Invalid", name: "invalid" },
        ]}
        value={value.valid === null ? null : value.valid ? "valid" : "invalid"}
        disabled={disabled}
        onChange={(v) => onChange({ ...value, valid: v === "valid" })}
      />
      {value.valid === false ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-small text-ink-secondary">
            Give a row where every premise is true and the conclusion is false.
          </legend>
          <div className="flex flex-wrap gap-4">
            {names.map((n) => (
              <span key={n} className="inline-flex items-center gap-2">
                <span className="font-mono text-small text-ink">{n}</span>
                <Segmented
                  label={n}
                  options={TRUTH}
                  value={value.row[n] ?? null}
                  disabled={disabled}
                  onChange={(v) => onChange({ ...value, row: { ...value.row, [n]: v } })}
                />
              </span>
            ))}
          </div>
        </fieldset>
      ) : null}
    </div>
  );
}
