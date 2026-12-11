"use client";

import { useState } from "react";
import { q, qText, signed } from "@/lib/viz/linear";
import {
  COMPLETE,
  COMPLETE_NAMES,
  type CompleteName,
  combination,
  completeSolution,
  qMatVec,
  qVecText,
  toQ,
} from "@/lib/viz/spaces";
import { Choice, Readout, Reading, Slider, Steps } from "./controls";
import { MatrixGrid } from "./matrix-grid";

/**
 * The complete solution to Ax = b: step through Gauss–Jordan on [A | b]
 * to reduced row echelon form, then set the free variables with sliders
 * and see x = xₚ + (free variables) times the special solutions, which
 * solves Ax = b whatever they are. Built for the lesson on the complete
 * solution.
 */
export function CompleteSolution() {
  const [name, setName] = useState<CompleteName>("Two free variables");
  const [step, setStep] = useState(0);
  const [free, setFree] = useState([0, 0]);
  const augmented = COMPLETE[name];
  const n = augmented[0].length - 1;
  const { steps, pivots, particular, special } = completeSolution(augmented);
  const at = steps[Math.min(step, steps.length - 1)];
  const done = step >= steps.length - 1;
  const x = particular ? combination([q(1), ...special.map((_, k) => q(free[k]))], [particular, ...special]) : null;
  const a = toQ(augmented.map((r) => r.slice(0, n)));

  const choose = (next: CompleteName) => {
    setName(next);
    setStep(0);
    setFree([0, 0]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="System" options={COMPLETE_NAMES} value={name} onChange={choose} />
      <MatrixGrid
        label="The augmented matrix [A | b]"
        rows={at.rows.map((r) => r.map(qText))}
        augmented
        marked={at.pivot}
        why="the pivot being used"
      />
      <Steps step={step} count={steps.length} onStep={setStep} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.words}
      </p>
      {done ? (
        particular && x ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {special.map((_, k) => {
                const column = Array.from({ length: n }, (_, c) => c).filter((c) => !pivots.includes(c))[k];
                return (
                  <Slider
                    key={k}
                    code
                    label={`x${column + 1}`}
                    value={free[k]}
                    min={-3}
                    max={3}
                    onChange={(v) => setFree((f) => f.map((old, i) => (i === k ? v : old)))}
                    display={signed(free[k])}
                  />
                );
              })}
            </div>
            <Readout className="flex flex-col gap-2">
              <Reading code label="xₚ">
                {qVecText(particular)}
              </Reading>
              {special.map((s, k) => (
                <Reading key={k} code label={`s${k + 1}`}>
                  {qVecText(s)}
                </Reading>
              ))}
              <Reading code label="x">
                {qVecText(x)}
              </Reading>
              <Reading code label="Ax">
                {qVecText(qMatVec(a, x))}
              </Reading>
            </Readout>
            <p aria-live="polite" className="text-small text-ink-secondary">
              {`The pivot columns are ${pivots.map((p) => p + 1).join(" and ")}, so ${special.length === 1 ? "one variable is" : `${special.length} variables are`} free. With the free variables 0, the last column of R gives the particular solution xₚ. Each special solution solves Ax = 0, so adding any multiple of it leaves Ax = b: Ax is (${augmented.map((r) => r[n]).join(", ")}) wherever the sliders are.`}
            </p>
          </>
        ) : (
          <p aria-live="polite" className="text-small text-ink-secondary">
            A row of R reads 0 = 1 in its last column: no x solves it, because b is not in the column space of A.
          </p>
        )
      ) : null}
    </div>
  );
}
