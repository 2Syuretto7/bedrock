"use client";

import { useState } from "react";
import {
  affineText,
  eliminate,
  equationText,
  outcome,
  qText,
  SYSTEM_NAMES,
  SYSTEMS,
  type SystemName,
  toRows,
  UNKNOWNS,
} from "@/lib/viz/linear";
import { Choice, Steps } from "./controls";
import { MatrixGrid } from "./matrix-grid";

/**
 * Elimination on a system of three equations, a row operation at a time:
 * the augmented matrix after each step with its equations beside it, the
 * pivot each step works below, and at the end what the last matrix says,
 * one solution by back substitution, none, or a line of them. Built for
 * the lesson on systems and elimination.
 */
export function EliminationSteps() {
  const [name, setName] = useState<SystemName>("One solution");
  const [step, setStep] = useState(0);
  const { steps, pivots } = eliminate(toRows(SYSTEMS[name]));
  const at = Math.min(step, steps.length - 1);
  const { rows, op, words } = steps[at];
  const last = at === steps.length - 1;
  const result = outcome(steps.at(-1)!.rows, pivots);
  const marked: [number, number] | null =
    op?.kind === "subtract" ? [op.source, rows[op.source].findIndex((x) => x.n !== 0)] : null;

  const choose = (next: SystemName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="System" options={SYSTEM_NAMES} value={name} onChange={choose} />
      <Steps step={at} count={steps.length} onStep={setStep} />
      <div className="flex flex-wrap items-center gap-6">
        <MatrixGrid
          label={`The augmented matrix after step ${at + 1}`}
          rows={rows.map((r) => r.map(qText))}
          augmented
          marked={marked}
          why="the pivot"
        />
        <ol className="flex flex-col gap-1 font-mono text-small text-ink">
          {rows.map((row, i) => (
            <li key={i}>{equationText(row)}</li>
          ))}
        </ol>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {words}{" "}
        {last
          ? result.kind === "one"
            ? `The matrix is now triangular, with a pivot in every column, so there is exactly one solution. Back substitution from the last equation up gives ${result.values.map((v, j) => `${UNKNOWNS[j]} = ${qText(v)}`).join(", ")}.`
            : result.kind === "none"
              ? `Row ${result.row + 1} now says 0 = ${qText(steps.at(-1)!.rows[result.row][3])}, which no x, y and z can make true, so the system has no solution.`
              : `The last row is all 0s, so it says 0 = 0 and nothing more. ${UNKNOWNS[result.free]} has no pivot and is free: call it t, and back substitution gives ${result.values.map((v, j) => `${UNKNOWNS[j]} = ${affineText(v)}`).join(", ")}, one solution for every number t.`
          : "Press Next for the next row operation."}
      </p>
    </div>
  );
}
