"use client";

import { useState } from "react";
import {
  ELEMENTARY_A,
  ELIMINATION_STEPS,
  identity,
  matmul,
  ROW_STEP_NAMES,
  ROW_STEPS,
  signed,
  stepMatrix,
} from "@/lib/viz/linear";
import { Choice } from "./controls";
import { MatrixGrid } from "./matrix-grid";

const text = (m: number[][]) => m.map((r) => r.map(signed));
const ALL = "All three steps" as const;
const OPTIONS = [...ROW_STEP_NAMES, ALL] as const;
type Option = (typeof OPTIONS)[number];

/** Which entry of E differs from the identity, to mark it. */
function changed(e: number[][]): [number, number] | null {
  const id = identity(e.length);
  for (let i = 0; i < e.length; i++)
    for (let j = 0; j < e.length; j++) if (i !== j && e[i][j] !== id[i][j]) return [i, j];
  return null;
}

/**
 * A row operation as a matrix: pick a step, and see its matrix E, the
 * identity with one change, and EA, which is A with that step done, with
 * the matrix that undoes it. "All three steps" multiplies the three steps
 * of elimination into one matrix that turns A into U. Built for the lesson
 * on elimination as matrices.
 */
export function ElementaryMatrix() {
  const [name, setName] = useState<Option>("Row 2 − 2 × row 1");
  const a = ELEMENTARY_A;
  let e: number[][];
  let undo: number[][];
  let words: string;
  if (name === ALL) {
    const [e21, e31, e32] = ELIMINATION_STEPS.map((s) => stepMatrix(ROW_STEPS[s]));
    e = matmul(e32.e, matmul(e31.e, e21.e));
    undo = matmul(e21.inverse, matmul(e31.inverse, e32.inverse));
    words =
      "E is the three steps multiplied together, the last on the left: E₃₂E₃₁E₂₁. EA is upper triangular, the U elimination ends with, and the matrix that undoes E holds the multipliers 2, 4 and 3 below its diagonal.";
  } else {
    const step = ROW_STEPS[name];
    ({ e, inverse: undo } = stepMatrix(step));
    words =
      step.kind === "subtract"
        ? `E is the identity with −${step.factor} in row ${step.target + 1}, column ${step.source + 1}, so EA is A with ${step.factor} × row ${step.source + 1} taken from row ${step.target + 1}, and every other row as it was. The matrix that undoes it adds ${step.factor} × row ${step.source + 1} back: +${step.factor} in the same place.`
        : `E is the identity with rows ${step.a + 1} and ${step.b + 1} swapped, a permutation matrix, so EA is A with those rows swapped. Swapping them again undoes it, so this E is its own inverse.`;
  }
  const ea = matmul(e, a);
  const mark = name === ALL ? null : changed(e);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Step" options={OPTIONS} value={name} onChange={setName} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">E</span>
          <MatrixGrid
            label="The matrix E"
            rows={text(e)}
            marked={mark}
            why="the entry that differs from the identity"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">A</span>
          <MatrixGrid label="The matrix A" rows={text(a)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">EA</span>
          <MatrixGrid label="The product EA" rows={text(ea)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">E⁻¹</span>
          <MatrixGrid
            label="The matrix that undoes E"
            rows={text(undo)}
            marked={mark}
            why="the entry that differs from the identity"
          />
        </div>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {words}
      </p>
    </div>
  );
}
