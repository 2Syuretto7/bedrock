"use client";

import { useState } from "react";
import { signed } from "@/lib/viz/linear";
import { fixed2, levelCurve, quadraticForm } from "@/lib/viz/spaces";
import { Arrow } from "./arrow";
import { Readout, Reading, Slider } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

const value = (x: number) => (Number.isInteger(x) ? signed(x) : fixed2(x));

/**
 * A quadratic form xᵀSx for a symmetric 2 by 2 matrix S: set its entries
 * and see the curve xᵀSx = 1, solid, and xᵀSx = −1, dashed. Positive
 * definite draws an ellipse, indefinite a pair of hyperbolas, and the
 * axes are the eigenvectors, the half-widths 1/√λ. Built for the lesson
 * on symmetric and positive definite matrices.
 */
export function QuadraticForm() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(2);
  const f = quadraticForm(a, b, c);
  const plus = levelCurve(a, b, c, 1);
  const minus = levelCurve(a, b, c, -1);
  const path = (run: [number, number][], p: { x: (v: number) => number; y: (v: number) => number }) =>
    run.map(([x, y], k) => `${k ? "L" : "M"}${p.x(x).toFixed(1)},${p.y(y).toFixed(1)}`).join(" ");
  const v2: [number, number] = [-f.v1[1], f.v1[0]];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-4">
        <Slider code label="a" value={a} min={-3} max={3} onChange={setA} display={signed(a)} />
        <Slider code label="b" value={b} min={-3} max={3} onChange={setB} display={signed(b)} />
        <Slider code label="c" value={c} min={-3} max={3} onChange={setC} display={signed(c)} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -3, xMax: 3, yMin: -3, yMax: 3 }}
          every={1}
          label={`The curves ${signed(a)}x² + ${signed(2 * b)}xy + ${signed(c)}y² = 1, solid, and = −1, dashed, for a form that is ${f.kind}, with its eigenvector directions drawn as arrows.`}
        >
          {(p) => (
            <>
              {plus.map((run, k) => (
                <path key={`p${k}`} d={path(run, p)} className="fill-none stroke-link" strokeWidth={2} />
              ))}
              {minus.map((run, k) => (
                <path key={`m${k}`} d={path(run, p)} className="fill-none stroke-ink-secondary" strokeDasharray="5 4" />
              ))}
              <Arrow p={p} from={[0, 0]} to={f.v1} name="λ₁" className="stroke-ink fill-ink" width={1.5} />
              <Arrow p={p} from={[0, 0]} to={v2} name="λ₂" className="stroke-ink-faint fill-ink-faint" width={1.5} />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">S</span>
            <MatrixGrid
              label="The symmetric matrix S"
              rows={[
                [signed(a), signed(b)],
                [signed(b), signed(c)],
              ]}
            />
          </div>
          <Reading code label="xᵀSx">
            {`${signed(a)}x² + ${signed(2 * b)}xy + ${signed(c)}y²`}
          </Reading>
          <Reading code label="λ₁, λ₂">
            {`${value(f.l1)}, ${value(f.l2)}`}
          </Reading>
          <Reading code label="det S">
            {signed(f.det)}
          </Reading>
          <Reading code label="pivots">
            {a === 0 ? "a is 0: no first pivot" : `${signed(a)}, ${value(f.det / a)}`}
          </Reading>
          <Reading label="Kind">{f.kind}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {f.kind === "positive definite"
          ? `Both eigenvalues are positive, so xᵀSx > 0 for every x ≠ 0, and xᵀSx = 1 is an ellipse whose axes lie along the eigenvectors, with half-widths 1/√λ: ${fixed2(1 / Math.sqrt(f.l1))} and ${fixed2(1 / Math.sqrt(f.l2))}. The pivots ${signed(a)} and ${value(f.det / a)} are positive too, as the tests say they must be.`
          : f.kind === "indefinite"
            ? "One eigenvalue is positive and one negative, so the form takes both signs: xᵀSx = 1 and xᵀSx = −1 are hyperbolas, and the origin is a saddle of the surface z = xᵀSx."
            : f.kind === "negative definite"
              ? "Both eigenvalues are negative, so xᵀSx < 0 for every x ≠ 0: only the dashed curve xᵀSx = −1 appears, an ellipse."
              : f.kind === "zero"
                ? "S is the zero matrix, so the form is 0 everywhere and neither curve exists."
                : "One eigenvalue is 0, so the form is 0 along its eigenvector: semidefinite, not definite, and the curve is a pair of parallel lines."}
      </p>
    </div>
  );
}
