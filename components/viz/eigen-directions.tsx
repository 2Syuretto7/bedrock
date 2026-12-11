"use client";

import { useState } from "react";
import { signed } from "@/lib/viz/linear";
import { ANGLES, EIGEN_MATRICES, EIGEN_NAMES, type EigenName, eigenAt, eigenvalues2, fixed2 } from "@/lib/viz/spaces";
import { Arrow, tipNames } from "./arrow";
import { Choice, Readout, Reading, Slider } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

const pair = (v: readonly number[]) => `(${fixed2(v[0])}, ${fixed2(v[1])})`;
const poly = (trace: number, det: number) =>
  `λ²${trace === 0 ? "" : ` ${trace < 0 ? "+" : "−"} ${Math.abs(trace)}λ`}${det === 0 ? "" : ` ${det < 0 ? "−" : "+"} ${Math.abs(det)}`}`;

/**
 * Eigenvectors as the directions a matrix only stretches: turn a unit
 * vector x round the circle and watch Ax. Where Ax lies along x, x is an
 * eigenvector and the stretch is its eigenvalue. The readout gives the
 * characteristic polynomial and its roots. Built for the lesson on
 * eigenvalues and eigenvectors.
 */
export function EigenDirections() {
  const [name, setName] = useState<EigenName>("Symmetric");
  const [angle, setAngle] = useState(30);
  const m = EIGEN_MATRICES[name];
  const { x, ax, along, lambda } = eigenAt(m, angle);
  const trace = m[0][0] + m[1][1];
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const values = eigenvalues2(m);

  // When x has eigenvalue 1, Ax is x: one name for both.
  const names = tipNames([
    [ax, "Ax"],
    [x, "x"],
  ]);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={EIGEN_NAMES} value={name} onChange={setName} />
      <Slider
        label="Angle of x"
        value={angle}
        min={0}
        max={ANGLES.at(-1)!}
        step={15}
        onChange={setAngle}
        display={`${angle}°`}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -4, xMax: 4, yMin: -4, yMax: 4 }}
          every={1}
          label={`The unit vector x at ${angle} degrees, ${pair(x)}, and Ax = ${pair(ax)}${along ? `, along x: x is an eigenvector with eigenvalue ${signed(lambda!)}` : ""}.`}
        >
          {(p) => (
            <>
              <circle cx={p.x(0)} cy={p.y(0)} r={p.x(1) - p.x(0)} className="fill-none stroke-ink-faint" />
              <Arrow p={p} from={[0, 0]} to={ax} name={names[0]} className="stroke-link fill-link" />
              <Arrow p={p} from={[0, 0]} to={x} name={names[1]} className="stroke-ink fill-ink" width={1.5} />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">A</span>
            <MatrixGrid label="The matrix A" rows={m.map((r) => r.map(signed))} />
          </div>
          <Reading code label="x">
            {pair(x)}
          </Reading>
          <Reading code label="Ax">
            {pair(ax)}
          </Reading>
          <Reading code label="det(A − λI)">
            {poly(trace, det)}
          </Reading>
          <Reading code label="eigenvalues">
            {values.length ? values.map((v) => signed(v)).join(" and ") : "none that are real"}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {along
          ? `Ax lies along x: Ax = ${signed(lambda!)}x, so x is an eigenvector with eigenvalue ${signed(lambda!)}${lambda! < 0 ? ", turned round to point the other way" : lambda === 0 ? ", sent to 0" : ""}.`
          : `Ax points in another direction from x, so x is not an eigenvector. Turn x until Ax lies along it.`}{" "}
        {name === "Rotate"
          ? "This matrix turns every vector a quarter turn, so no direction stays put: λ² + 1 = 0 has no real root."
          : name === "Repeated"
            ? "λ = 2 is a double root, but only the multiples of (1, 0) are eigenvectors: one direction, not two."
            : `The eigenvalues are the roots of λ² − (trace)λ + det, here ${values.map((v) => signed(v)).join(" and ")}: they add to the trace, ${signed(trace)}, and multiply to the determinant, ${signed(det)}.`}
      </p>
    </div>
  );
}
