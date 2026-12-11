"use client";

import { useState } from "react";
import { qText, signed, vecText } from "@/lib/viz/linear";
import { independence, PALETTE, PALETTE_NAMES, type PaletteName, relationText, rref } from "@/lib/viz/spaces";
import { Label, Readout, Reading, Toggle } from "./controls";
import { MatrixGrid } from "./matrix-grid";

/**
 * Vectors in three dimensions, chosen from five: they are the columns of
 * a matrix, and elimination finds its pivots. A pivot in every column
 * means independent; a free column gives a relation among them. The
 * number of pivots is the dimension of their span. Built for the lesson
 * on independence, bases and dimension.
 */
export function IndependenceCheck() {
  const [chosen, setChosen] = useState<PaletteName[]>(["a", "b"]);
  const toggle = (name: PaletteName) =>
    setChosen((now) =>
      now.includes(name) ? now.filter((n) => n !== name) : PALETTE_NAMES.filter((n) => now.includes(n) || n === name),
    );
  const { columns, pivots, relation } = independence(chosen);
  const a = columns.length ? columns[0].map((_, i) => columns.map((c) => c[i])) : [];
  const r = a.length ? rref(a).r : [];
  const independent = columns.length > 0 && pivots.length === columns.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <Label>Vectors</Label>
        <div role="group" aria-label="Vectors" className="flex flex-wrap gap-1">
          {PALETTE_NAMES.map((name) => (
            <Toggle key={name} on={chosen.includes(name)} onClick={() => toggle(name)}>
              {`${name} = ${vecText(PALETTE[name])}`}
            </Toggle>
          ))}
        </div>
      </div>
      {columns.length ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">A</span>
            <MatrixGrid label="The chosen vectors as columns" rows={a.map((row) => row.map(signed))} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">R</span>
            <MatrixGrid label="Its reduced row echelon form" rows={r.map((row) => row.map(qText))} />
          </div>
        </div>
      ) : null}
      <Readout className="flex flex-col gap-2">
        <Reading label="Pivot columns">{pivots.length ? pivots.map((p) => chosen[p]).join(", ") : "none"}</Reading>
        <Reading label="Dimension of the span">{pivots.length}</Reading>
        <Reading label="Relation">{relation ? relationText(relation, chosen) : "none"}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {columns.length === 0
          ? "Choose some vectors."
          : independent
            ? `Every column has a pivot, so the only combination of ${chosen.join(", ")} that gives 0 is the one with every weight 0: they are independent, and a basis for the ${pivots.length === 3 ? "whole of three-dimensional space" : pivots.length === 2 ? "plane they span" : "line it spans"}.`
            : `${chosen[chosen.findIndex((_, i) => !pivots.includes(i))]} has no pivot, so it is a combination of the vectors before it, and ${relationText(relation!, chosen)}. They are dependent. The pivot columns, ${pivots.map((p) => chosen[p]).join(", ")}, are a basis for their span, which has dimension ${pivots.length}.${columns.length > 3 ? " Four vectors in three dimensions are always dependent." : ""}`}
      </p>
    </div>
  );
}
