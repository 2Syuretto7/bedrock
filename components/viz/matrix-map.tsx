"use client";

import { useState } from "react";
import {
  apply,
  column,
  det2,
  MAP_NAMES,
  MAP_POINTS,
  MAPS,
  type MapName,
  type MapPoint,
  POINTS,
  signed,
  vecText,
} from "@/lib/viz/linear";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

/**
 * A 2 by 2 matrix as a map of the plane: the unit square and where the
 * matrix sends it, its two columns, which are where (1, 0) and (0, 1) land,
 * and a vector x taken to Ax as x₁ times the first column plus x₂ times the
 * second, tip to tail. Built for the lesson on matrices.
 */
export function MatrixMap() {
  const [name, setName] = useState<MapName>("Shear");
  const [point, setPoint] = useState<MapPoint>("(2, 1)");
  const { m, story } = MAPS[name];
  const x = POINTS[point];
  const c1 = column(m, 0);
  const c2 = column(m, 1);
  const first: [number, number] = [x[0] * c1[0] + 0, x[0] * c1[1] + 0];
  const ax = apply(m, x);
  const square = [[0, 0], c1, [c1[0] + c2[0], c1[1] + c2[1]], c2];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={MAP_NAMES} value={name} onChange={setName} />
      <Choice code label="x" options={MAP_POINTS} value={point} onChange={setPoint} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -4, xMax: 4, yMin: -4, yMax: 4 }}
          label={`The unit square and its image under the matrix, a shaded shape with corners at the origin, ${vecText(c1)}, ${vecText([c1[0] + c2[0], c1[1] + c2[1]])} and ${vecText(c2)}; the vector x = ${vecText(x)} and its image Ax = ${vecText(ax)}.`}
        >
          {(p) => (
            <>
              <polygon
                points={[
                  [0, 0],
                  [1, 0],
                  [1, 1],
                  [0, 1],
                ]
                  .map(([a, b]) => `${p.x(a)},${p.y(b)}`)
                  .join(" ")}
                className="fill-none stroke-ink-faint"
                strokeDasharray="4 3"
              />
              <polygon
                points={square.map(([a, b]) => `${p.x(a)},${p.y(b)}`).join(" ")}
                className="fill-active-fill stroke-ink-secondary"
                fillOpacity={0.6}
              />
              <Arrow p={p} from={[0, 0]} to={x} name="x" className="stroke-ink-faint fill-ink-faint" width={1.5} />
              <Arrow p={p} from={[0, 0]} to={first} className="stroke-ink-secondary fill-ink-secondary" dashed />
              <Arrow p={p} from={first} to={ax} className="stroke-ink-secondary fill-ink-secondary" dashed />
              <Arrow p={p} from={[0, 0]} to={ax} name="Ax" className="stroke-link fill-link" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">A</span>
            <MatrixGrid label={`The matrix ${name}`} rows={m.map((r) => r.map(signed))} />
          </div>
          <Reading code label="columns">
            {`${vecText(c1)} and ${vecText(c2)}`}
          </Reading>
          <Reading code label="Ax">
            {`${signed(x[0])} × ${vecText(c1)} + ${signed(x[1])} × ${vecText(c2)} = ${vecText(ax)}`}
          </Reading>
          <Reading code label="rows · x">
            {`${signed(ax[0])} and ${signed(ax[1])}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${story} The dashed square is the unit square, and the shaded shape is where the matrix sends it: its sides are the columns ${vecText(c1)} and ${vecText(c2)}, and its area is ${Math.abs(det2(m))}. `}
        {`Ax is ${signed(x[0])} times the first column and then ${signed(x[1])} times the second, tip to tail, and each entry of Ax is a row of A dotted with x.`}
      </p>
    </div>
  );
}
