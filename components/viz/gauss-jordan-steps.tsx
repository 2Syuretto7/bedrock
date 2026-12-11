"use client";

import { useState } from "react";
import { GAUSS_JORDAN, GAUSS_JORDAN_NAMES, type GaussJordanName, gaussJordan, qText } from "@/lib/viz/linear";
import { Choice, Steps } from "./controls";
import { MatrixGrid } from "./matrix-grid";

/**
 * Gauss–Jordan elimination on [A | I], a step at a time: swap when a
 * pivot place holds 0, divide each pivot row by its pivot, and clear above
 * and below every pivot, until the left half is I and the right half is
 * the inverse, or a column has no pivot and A is singular. Built for the
 * lesson on inverses.
 */
export function GaussJordanSteps() {
  const [name, setName] = useState<GaussJordanName>("2 by 2");
  const [step, setStep] = useState(0);
  const { steps, inverse, missing } = gaussJordan(GAUSS_JORDAN[name]);
  const at = Math.min(step, steps.length - 1);
  const shown = steps[at];
  const n = GAUSS_JORDAN[name].length;
  const last = at === steps.length - 1;

  const choose = (next: GaussJordanName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={GAUSS_JORDAN_NAMES} value={name} onChange={choose} />
      <Steps step={at} count={steps.length} onStep={setStep} />
      <div className="flex flex-wrap items-center gap-2 font-mono text-small text-ink">
        <span className="text-ink-faint">[A | I]</span>
        <MatrixGrid
          label={`A on the left and, beside it, ${n === 2 ? "two" : "three"} more columns that start as the identity`}
          rows={shown.rows.map((r) => r.map(qText))}
          marked={shown.marked}
          why="the entry this step worked on"
          split={n}
        />
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {shown.words}{" "}
        {last
          ? inverse
            ? `Each column of the right half solves Ax = one column of I, so the right half is A⁻¹. Its first row is (${inverse[0].map(qText).join(", ")}).`
            : `Elimination stopped at column ${(missing ?? 0) + 1}: with no pivot there, the columns of A lie in a smaller flat space, and no matrix undoes A.`
          : "Press Next for the next row operation."}
      </p>
    </div>
  );
}
