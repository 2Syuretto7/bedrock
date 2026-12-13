"use client";

import { useState } from "react";
import {
  leastSquaresAt,
  levelCurve,
  LSQ_PROBLEMS,
  PROBLEM_NAMES,
  type ProblemName,
  segmentsPath,
  show,
  showVec,
  squaredError,
} from "@/lib/viz/multivariable";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };

/**
 * The squared error ‖Ax − b‖² of a small least squares problem, drawn as
 * level curves over the two unknowns: pick a point and see the residual,
 * the error and the gradient 2Aᵀ(Ax − b), at right angles to the level
 * curve and pointing away from the minimiser, which solves the normal
 * equations. Built for the lesson on matrix calculus.
 */
export function LeastSquaresBowl() {
  const [name, setName] = useState<ProblemName>("Fit a line");
  const [x, setX] = useState(-1);
  const [y, setY] = useState(1.5);
  const problem = LSQ_PROBLEMS[name];
  const at = leastSquaresAt(name, x, y);
  const f = squaredError(name);
  // The gradient is drawn at length 1, its direction alone: its size is in the readout.
  const unit: [number, number] = at.length === 0 ? [x, y] : [x + at.grad[0] / at.length, y + at.grad[1] / at.length];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Problem" options={PROBLEM_NAMES} value={name} onChange={setName} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Slider code label="x₁" value={x} min={-2} max={2} step={0.5} onChange={setX} display={show(x)} />
        <Slider code label="x₂" value={y} min={-2} max={2} step={0.5} onChange={setY} display={show(y)} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          every={1}
          label={`Level curves of the squared error for ${problem.text}, over the unknowns x₁ across and x₂ up, with the point (${show(x)}, ${show(y)}), the direction of the gradient there as an arrow, and the minimiser as a ringed dot.`}
        >
          {(p) => (
            <>
              {problem.levels.map((c) => (
                <path
                  key={c}
                  d={segmentsPath(levelCurve(f, c, BOX), p)}
                  className="fill-none stroke-ink-faint"
                  strokeWidth={1}
                />
              ))}
              <path
                d={segmentsPath(levelCurve(f, at.error, BOX), p)}
                className="fill-none stroke-link"
                strokeWidth={2}
              />
              <circle
                cx={p.x(at.best[0])}
                cy={p.y(at.best[1])}
                r={6}
                className="fill-none stroke-ink"
                strokeWidth={1.5}
              />
              <circle cx={p.x(at.best[0])} cy={p.y(at.best[1])} r={2} className="fill-ink" />
              <Arrow p={p} from={[x, y]} to={unit} name="∇f" className="stroke-ink fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Ax − b">
            {showVec(at.residual)}
          </Reading>
          <Reading code label="‖Ax − b‖²">
            {show(at.error)}
          </Reading>
          <Reading code label="2Aᵀ(Ax − b)">
            {showVec(at.grad)}
          </Reading>
          <Reading code label="Minimiser">
            {showVec(at.best)}
          </Reading>
          <Reading code label="Least error">
            {show(at.least)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.length < 1e-9
          ? "The gradient is 0: this point solves the normal equations AᵀAx = Aᵀb, and the error is as small as it can be."
          : `The gradient, of length ${show(at.length)}, is at right angles to the level curve through the point and points uphill; a step against it moves towards the minimiser at (${show(at.best[0])}, ${show(at.best[1])}).`}
      </p>
    </div>
  );
}
