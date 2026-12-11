"use client";

import { useState } from "react";
import {
  entryTerms,
  matmul,
  PRODUCT_NAMES,
  PRODUCTS,
  type ProductName,
  productCost,
  signed,
  termsText,
} from "@/lib/viz/linear";
import { Choice, Readout, Reading } from "./controls";
import { MatrixGrid } from "./matrix-grid";

const text = (m: number[][]) => m.map((r) => r.map(signed));

/**
 * A product AB worked out one entry at a time: pick a row of A and a
 * column of B, and the entry where they meet is their dot product,
 * written out. The readout counts the multiplications the whole product
 * takes, and shows BA beside it, to see that the order matters. Built for
 * the lesson on matrix multiplication.
 */
export function MatrixProduct() {
  const [name, setName] = useState<ProductName>("2 by 3 times 3 by 2");
  const [row, setRow] = useState(1);
  const [column, setColumn] = useState(1);
  const { a, b, story } = PRODUCTS[name];
  const ab = matmul(a, b);
  const ba = matmul(b, a);
  const rows = Array.from({ length: a.length }, (_, i) => i + 1);
  const columns = Array.from({ length: b[0].length }, (_, j) => j + 1);
  const i = Math.min(row, a.length) - 1;
  const j = Math.min(column, b[0].length) - 1;
  const { terms, sum } = entryTerms(a, b, i, j);
  const [m, n, p] = [a.length, b.length, b[0].length];
  const same = ab.length === ba.length && ab.every((r, x) => r.every((v, y) => v === ba[x][y]));

  const choose = (next: ProductName) => {
    setName(next);
    setRow(1);
    setColumn(1);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrices" options={PRODUCT_NAMES} value={name} onChange={choose} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Row of A" options={rows} value={i + 1} onChange={setRow} />
        <Choice label="Column of B" options={columns} value={j + 1} onChange={setColumn} />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">A</span>
          <MatrixGrid label="The matrix A" rows={text(a)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">B</span>
          <MatrixGrid label="The matrix B" rows={text(b)} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">AB</span>
          <MatrixGrid label="The product AB" rows={text(ab)} marked={[i, j]} why="the entry being worked out" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">BA</span>
          <MatrixGrid label="The product BA" rows={text(ba)} />
        </div>
      </div>
      <Readout className="flex flex-col gap-2">
        <Reading code label={`entry (${i + 1}, ${j + 1})`}>
          {`${termsText(terms)} = ${signed(sum)}`}
        </Reading>
        <Reading code label="multiplications">
          {`${m} × ${n} × ${p} = ${productCost(m, n, p)}`}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${story} Entry (${i + 1}, ${j + 1}) of AB is row ${i + 1} of A dotted with column ${j + 1} of B, ${n} products added, and all ${m * p} entries take ${productCost(m, n, p)} multiplications. `}
        {same ? "Here AB and BA happen to be equal." : "AB and BA are different matrices, so the order matters."}
      </p>
    </div>
  );
}
