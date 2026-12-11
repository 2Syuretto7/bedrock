"use client";

import { useState } from "react";
import { qText, signed } from "@/lib/viz/linear";
import { FOUR, FOUR_NAMES, type FourName, fourSubspaces, qVecText } from "@/lib/viz/spaces";
import { Choice, Readout, Reading } from "./controls";
import { MatrixGrid } from "./matrix-grid";

const SPACES = ["Column space", "Null space", "Row space", "Left null space"] as const;
type Space = (typeof SPACES)[number];

/**
 * The four fundamental subspaces of a matrix, found by elimination: pick
 * a matrix and a subspace, and read a basis for it and its dimension. The
 * pivot columns of A span its column space, the special solutions its
 * null space, the nonzero rows of R its row space, and the special
 * solutions of Aᵀ its left null space. Built for the lesson on the four
 * fundamental subspaces.
 */
export function FourSubspaces() {
  const [name, setName] = useState<FourName>("3 by 4, rank 2");
  const [space, setSpace] = useState<Space>("Column space");
  const a = FOUR[name];
  const f = fourSubspaces(a);
  const basis = {
    "Column space": f.column,
    "Null space": f.null,
    "Row space": f.row,
    "Left null space": f.leftNull,
  }[space];
  const where = {
    "Column space": `in ${f.m}-dimensional space, spanned by the pivot columns of A, columns ${f.pivots.map((p) => p + 1).join(" and ")}`,
    "Null space": `in ${f.n}-dimensional space: one special solution for each of the ${f.n - f.rank} free columns`,
    "Row space": `in ${f.n}-dimensional space, spanned by the ${f.rank} nonzero rows of R`,
    "Left null space": `in ${f.m}-dimensional space: the vectors y with Aᵀy = 0, one for each of the ${f.m - f.rank} free columns of Aᵀ`,
  }[space];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={FOUR_NAMES} value={name} onChange={setName} />
      <Choice label="Subspace" options={SPACES} value={space} onChange={setSpace} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">A</span>
          <MatrixGrid label="The matrix A" rows={a.map((r) => r.map(signed))} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">R</span>
          <MatrixGrid label="The reduced row echelon form of A" rows={f.r.map((r) => r.map(qText))} />
        </div>
      </div>
      <Readout className="flex flex-col gap-2">
        <Reading label="Basis">{basis.length ? basis.map(qVecText).join(", ") : "none: only the zero vector"}</Reading>
        <Reading label="Dimension">{basis.length}</Reading>
        <Reading label="Rank">{f.rank}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`A is ${f.m} by ${f.n} with rank ${f.rank}. The ${space.toLowerCase()} lives ${where}, so its dimension is ${basis.length}. `}
        {`Rank–nullity: the column space and null space have dimensions ${f.rank} + ${f.n - f.rank} = ${f.n}, the number of columns; the row space and left null space have ${f.rank} + ${f.m - f.rank} = ${f.m}, the number of rows.`}
      </p>
    </div>
  );
}
