"use client";

import { useState } from "react";
import { LU_MATRICES, LU_NAMES, type LuName, luSteps, multiply, qText } from "@/lib/viz/linear";
import { Choice, Steps } from "./controls";
import { MatrixGrid } from "./matrix-grid";

/**
 * Elimination that keeps its multipliers: step by step, U is worked down
 * from A to an upper triangular matrix, and each multiplier used is
 * written into L below its diagonal, until L times U gives A back. Built
 * for the lesson on LU and the transpose.
 */
export function LuSteps() {
  const [name, setName] = useState<LuName>("Whole multipliers");
  const [step, setStep] = useState(0);
  const { steps, l, u } = luSteps(LU_MATRICES[name]);
  const at = Math.min(step, steps.length - 1);
  const shown = steps[at];
  const last = at === steps.length - 1;
  const product = multiply(l, u);

  const choose = (next: LuName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={LU_NAMES} value={name} onChange={choose} />
      <Steps step={at} count={steps.length} onStep={setStep} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">A</span>
          <MatrixGrid label="The matrix A" rows={LU_MATRICES[name].map((r) => r.map((x) => qText({ n: x, d: 1 })))} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">L</span>
          <MatrixGrid
            label="L so far"
            rows={shown.l.map((r) => r.map((x) => (x === null ? "?" : qText(x))))}
            marked={shown.pivot}
            why="the multiplier just written"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">U</span>
          <MatrixGrid
            label="U so far"
            rows={shown.u.map((r) => r.map(qText))}
            marked={shown.pivot}
            why="the entry just made 0"
          />
        </div>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {shown.words}{" "}
        {last
          ? `U is upper triangular and L holds every multiplier, so A = LU: multiplying L by U gives back ${product.map((r) => `(${r.map(qText).join(", ")})`).join(", ")}, the rows of A.`
          : "A ? in L is a multiplier still to come. Press Next to eliminate the next entry."}
      </p>
    </div>
  );
}
