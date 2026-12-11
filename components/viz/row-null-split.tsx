"use client";

import { useState } from "react";
import { qText, signed, vecText } from "@/lib/viz/linear";
import {
  qNum,
  qVecText,
  rowNullSplit,
  SPLIT_NAMES,
  SPLIT_POINTS,
  SPLIT_XS,
  SPLITS,
  type SplitName,
  type SplitPoint,
} from "@/lib/viz/spaces";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

/**
 * The row space and the null space of a 2 by 2 matrix of rank 1: two
 * perpendicular lines through 0. Any x splits into a part on each, and A
 * sends the null space part to 0, so Ax is A times the row space part
 * alone. Built for the lesson on orthogonality.
 */
export function RowNullSplit() {
  const [name, setName] = useState<SplitName>("Rows along (1, 2)");
  const [point, setPoint] = useState<SplitPoint>("(4, 1)");
  const a = SPLITS[name];
  const x = SPLIT_XS[point];
  const s = rowNullSplit(a, x);
  const [d0, d1] = s.direction;
  const rowEnd: [number, number] = [qNum(s.rowPart[0]), qNum(s.rowPart[1])];
  const far = 8 / Math.hypot(d0, d1);

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="A" options={SPLIT_NAMES} value={name} onChange={setName} />
      <Choice code label="x" options={SPLIT_POINTS} value={point} onChange={setPoint} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -5, xMax: 5, yMin: -5, yMax: 5 }}
          every={1}
          label={`The row space, the line through ${vecText(s.direction)}, and the null space, the line at right angles to it. x = ${vecText(x)} splits into ${qVecText(s.rowPart)} on the row space and ${qVecText(s.nullPart)} on the null space.`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(-far * d0)}
                y1={p.y(-far * d1)}
                x2={p.x(far * d0)}
                y2={p.y(far * d1)}
                className="stroke-link"
                strokeOpacity={0.6}
              />
              <line
                x1={p.x(far * d1)}
                y1={p.y(-far * d0)}
                x2={p.x(-far * d1)}
                y2={p.y(far * d0)}
                className="stroke-ink-secondary"
                strokeDasharray="4 3"
              />
              <Arrow p={p} from={[0, 0]} to={rowEnd} name="row part" className="stroke-link fill-link" />
              <Arrow
                p={p}
                from={rowEnd}
                to={x}
                name="null part"
                className="stroke-ink-secondary fill-ink-secondary"
                dashed
              />
              <Arrow p={p} from={[0, 0]} to={x} name="x" className="stroke-ink fill-ink" width={1.5} />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">A</span>
            <MatrixGrid label="The matrix A" rows={a.map((r) => r.map(signed))} />
          </div>
          <Reading code label="row part">
            {qVecText(s.rowPart)}
          </Reading>
          <Reading code label="null part">
            {qVecText(s.nullPart)}
          </Reading>
          <Reading code label="row part · null part">
            {qText(s.across)}
          </Reading>
          <Reading code label="Ax">
            {qVecText(s.ax)}
          </Reading>
          <Reading code label="A(row part)">
            {qVecText(s.arow)}
          </Reading>
          <Reading code label="A(null part)">
            {qVecText(s.anull)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Every row of A is a multiple of ${vecText(s.direction)}, so the row space is the solid line through it, and the null space, the vectors that every row is perpendicular to, is the dashed line at right angles. The two parts of x have dot product 0. A sends the null part to 0, so Ax = ${qVecText(s.ax)} comes from the row part alone: every x on the same dashed line lands in the same place.`}
      </p>
    </div>
  );
}
