"use client";

import { useState } from "react";
import {
  isSymmetric,
  matmul,
  signed,
  termsText,
  TRANSPOSE_NAMES,
  TRANSPOSES,
  type TransposeName,
  transposeOf,
} from "@/lib/viz/linear";
import { Choice, Readout, Reading } from "./controls";
import { MatrixGrid } from "./matrix-grid";

const text = (m: number[][]) => m.map((r) => r.map(signed));

/**
 * A matrix and its transpose side by side: pick an entry of A, and the
 * same number stands in the mirrored place of Aᵀ. Below them, AᵀA, whose
 * entry (i, j) is column i of A dotted with column j, symmetric whatever
 * A is. Built for the lesson on the transpose and symmetric matrices.
 */
export function TransposeView() {
  const [name, setName] = useState<TransposeName>("2 by 3");
  const [row, setRow] = useState(1);
  const [column, setColumn] = useState(2);
  const a = TRANSPOSES[name];
  const t = transposeOf(a);
  const gram = matmul(t, a);
  const i = Math.min(row, a.length) - 1;
  const j = Math.min(column, a[0].length) - 1;
  const terms = t[Math.min(i, t.length - 1)].map((x, k) => [x, a[k][j]] as [number, number]);
  const square = a.length === a[0].length;
  const identity = square && gram.every((r, x) => r.every((v, y) => v === (x === y ? 1 : 0)));

  const choose = (next: TransposeName) => {
    setName(next);
    setRow(1);
    setColumn(2);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={TRANSPOSE_NAMES} value={name} onChange={choose} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Row of A" options={a.map((_, x) => x + 1)} value={i + 1} onChange={setRow} />
        <Choice label="Column of A" options={a[0].map((_, y) => y + 1)} value={j + 1} onChange={setColumn} />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">A</span>
          <MatrixGrid label="The matrix A" rows={text(a)} marked={[i, j]} why="the entry chosen" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">Aᵀ</span>
          <MatrixGrid label="The transpose of A" rows={text(t)} marked={[j, i]} why="the same entry, mirrored" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">AᵀA</span>
          <MatrixGrid
            label="The product of A transposed with A"
            rows={text(gram)}
            marked={i < gram.length ? [i, j] : null}
            why="column i of A dotted with column j"
          />
        </div>
      </div>
      <Readout className="flex flex-col gap-2">
        <Reading code label={`A(${i + 1}, ${j + 1}) and Aᵀ(${j + 1}, ${i + 1})`}>
          {`${signed(a[i][j])} and ${signed(t[j][i])}`}
        </Reading>
        {i < gram.length ? (
          <Reading code label={`AᵀA(${i + 1}, ${j + 1})`}>
            {`column ${i + 1} · column ${j + 1} = ${termsText(terms)} = ${signed(gram[i][j])}`}
          </Reading>
        ) : null}
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`A is ${a.length} by ${a[0].length}, so Aᵀ is ${a[0].length} by ${a.length}: row ${i + 1} of A is column ${i + 1} of Aᵀ, and the entry in row ${i + 1}, column ${j + 1} of A stands in row ${j + 1}, column ${i + 1} of Aᵀ. `}
        {isSymmetric(a)
          ? "A is symmetric: it equals its transpose, mirrored across its diagonal. "
          : square
            ? "A is square but not symmetric, so Aᵀ is a different matrix. "
            : ""}
        {identity
          ? "AᵀA is the identity: the columns of a permutation matrix are perpendicular unit vectors, so its transpose undoes it."
          : `AᵀA is ${gram.length} by ${gram.length} and symmetric, with the squared lengths of A's columns, ${gram.map((r, x) => r[x]).join(", ")}, down its diagonal.`}
      </p>
    </div>
  );
}
