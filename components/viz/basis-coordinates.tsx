"use client";

import { useState } from "react";
import { qText, signed, vecText } from "@/lib/viz/linear";
import {
  BASES,
  BASIS_NAMES,
  BASIS_POINTS,
  BASIS_VECTORS,
  type BasisName,
  type BasisVector,
  inBasis,
  MAP_IN_BASIS_NAMES,
  MAPS_IN_BASIS,
  type MapInBasisName,
  qNum,
  qVecText,
} from "@/lib/viz/spaces";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

/**
 * Coordinates in a basis of the plane: pick a basis, drawn as its own
 * slanted grid, and a vector, reached by going c₁ along b₁ and then c₂
 * along b₂. Below, a map's matrix in the standard basis and in the chosen
 * one, M⁻¹AM, which is the same map written in the new coordinates.
 * Built for the lesson on linear maps and change of basis.
 */
export function BasisCoordinates() {
  const [basis, setBasis] = useState<BasisName>("(1, 1) and (1, −1)");
  const [point, setPoint] = useState<BasisVector>("(3, 1)");
  const [map, setMap] = useState<MapInBasisName>("Reflect in y = x");
  const [b1, b2] = BASES[basis];
  const v = BASIS_POINTS[point];
  const { coords, similar } = inBasis(basis, v, MAPS_IN_BASIS[map]);
  const [c1] = coords.map(qNum);
  const corner: [number, number] = [c1 * b1[0], c1 * b1[1]];
  const lines = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="Basis" options={BASIS_NAMES} value={basis} onChange={setBasis} />
      <Choice code label="v" options={BASIS_VECTORS} value={point} onChange={setPoint} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -5, xMax: 5, yMin: -5, yMax: 5 }}
          every={1}
          label={`The basis b₁ = ${vecText(b1)} and b₂ = ${vecText(b2)} drawn as a slanted grid, and v = ${vecText(v)} reached by ${qText(coords[0])} times b₁ and then ${qText(coords[1])} times b₂.`}
        >
          {(p) => (
            <>
              {lines.map((k) => (
                <g key={k} className="stroke-ink-faint" strokeOpacity={0.6}>
                  <line
                    x1={p.x(k * b1[0] - 8 * b2[0])}
                    y1={p.y(k * b1[1] - 8 * b2[1])}
                    x2={p.x(k * b1[0] + 8 * b2[0])}
                    y2={p.y(k * b1[1] + 8 * b2[1])}
                    strokeDasharray="2 3"
                  />
                  <line
                    x1={p.x(k * b2[0] - 8 * b1[0])}
                    y1={p.y(k * b2[1] - 8 * b1[1])}
                    x2={p.x(k * b2[0] + 8 * b1[0])}
                    y2={p.y(k * b2[1] + 8 * b1[1])}
                    strokeDasharray="2 3"
                  />
                </g>
              ))}
              <Arrow
                p={p}
                from={[0, 0]}
                to={b1}
                name="b₁"
                className="stroke-ink-secondary fill-ink-secondary"
                width={1.5}
              />
              <Arrow
                p={p}
                from={[0, 0]}
                to={b2}
                name="b₂"
                className="stroke-ink-secondary fill-ink-secondary"
                width={1.5}
              />
              <Arrow p={p} from={[0, 0]} to={corner} className="stroke-ink-secondary fill-ink-secondary" dashed />
              <Arrow p={p} from={corner} to={v} className="stroke-ink-secondary fill-ink-secondary" dashed />
              <Arrow p={p} from={[0, 0]} to={v} name="v" className="stroke-link fill-link" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="v in the basis">
            {qVecText(coords)}
          </Reading>
          <Reading code label="check">
            {`${qText(coords[0])}${vecText(b1)} + ${qText(coords[1])}${vecText(b2)} = ${vecText(v)}`}
          </Reading>
        </Readout>
      </div>
      <Choice label="Map" options={MAP_IN_BASIS_NAMES} value={map} onChange={setMap} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">A</span>
          <MatrixGrid label="The map in the standard basis" rows={MAPS_IN_BASIS[map].map((r) => r.map(signed))} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">M⁻¹AM</span>
          <MatrixGrid label="The same map in the chosen basis" rows={similar.map((r) => r.map(qText))} />
        </div>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`M has b₁ and b₂ as its columns, so M times the coordinates gives v, and M⁻¹v gives the coordinates, ${qVecText(coords)}. `}
        {similar[0][1].n === 0 && similar[1][0].n === 0
          ? `In this basis the map's matrix is diagonal: it scales b₁ by ${qText(similar[0][0])} and b₂ by ${qText(similar[1][1])}, which says what the map does more plainly than A.`
          : "In this basis the map's matrix is not diagonal; it is the same map, written in other coordinates, with the same determinant and trace as A."}
      </p>
    </div>
  );
}
