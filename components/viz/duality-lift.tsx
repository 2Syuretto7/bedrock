"use client";

import { useState } from "react";
import { DUAL_NAMES, DUAL_PROBLEMS, dualAt, show, type DualProblem } from "@/lib/viz/optimisation";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: -4, xMax: 4, yMin: -3, yMax: 5 };

/**
 * Minimise f(x) subject to x ≤ 1, one variable: the graph of f, the
 * Lagrangian f(x) + λ(x − 1) at the chosen price, its lowest point, whose
 * height is the dual function q(λ), and the optimal value p*. On the two
 * convex functions the best price lifts q to p*; on the third a gap is
 * left. Built for the lesson on constraints and duality.
 */
export function DualityLift() {
  const [name, setName] = useState<DualProblem>("½(x − 3)²");
  const [lambda, setLambda] = useState(0.5);
  const { f, price } = DUAL_PROBLEMS[name];
  const at = dualAt(name, lambda);
  const gap = at.primal - at.dual;
  const best = Math.abs(lambda - price) < 1e-9;
  const verdict = best
    ? gap < 1e-6
      ? `This is the best price, and q(λ) has reached p*: there is no gap.${price === 0 ? " The price is 0, as the constraint is idle." : ""}`
      : `This is the best price, and q(λ) is still ${show(gap, 3)} below p*. That is the duality gap: f is not convex, and at this price the Lagrangian has two lowest points, one on either side of the fence.`
    : lambda < price
      ? "The price is too low: the lowest point breaks the constraint and pays for it. Raise λ."
      : "The price is too high: the lowest point keeps further inside than it needs to. Lower λ.";

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="f(x)" options={DUAL_NAMES} value={name} onChange={setName} />
      <Slider code label="λ" value={lambda} min={0} max={4} step={0.1} onChange={setLambda} display={show(lambda)} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The graph of ${name}, allowed where x is at most 1, and its Lagrangian at the price ${show(lambda)}, whose lowest point is at x = ${show(at.x)} with height ${show(at.dual)}. The optimal value is ${show(at.primal)}.`}
        >
          {(p) => (
            <>
              <rect
                x={p.x(1)}
                y={p.y(5)}
                width={p.x(4) - p.x(1)}
                height={p.y(-3) - p.y(5)}
                className="fill-ink-faint"
                fillOpacity={0.12}
              />
              <line
                x1={p.x(1)}
                x2={p.x(1)}
                y1={p.y(5)}
                y2={p.y(-3)}
                className="stroke-ink-secondary"
                strokeWidth={1.5}
              />
              <line
                x1={p.x(-4)}
                x2={p.x(4)}
                y1={p.y(at.primal)}
                y2={p.y(at.primal)}
                className="stroke-ink"
                strokeDasharray="1 3"
              />
              <path d={p.path(f)} fill="none" className="stroke-ink" strokeWidth={2} />
              <path
                d={p.path((x) => f(x) + lambda * (x - 1))}
                fill="none"
                className="stroke-link"
                strokeWidth={2}
                strokeDasharray="6 3"
              />
              <circle cx={p.x(at.x)} cy={p.y(at.dual)} r={4} className="fill-link" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="q(λ)">
            {show(at.dual, 3)}
          </Reading>
          <Reading code label="p*">
            {show(at.primal, 3)}
          </Reading>
          <Reading code label="p* − q(λ)">
            {show(gap, 3)}
          </Reading>
          <Reading label="Lowest at">
            x = {show(at.x)}, {at.feasible ? "allowed" : "not allowed"}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict} The shaded side is not allowed, and the dotted line is p*.
      </p>
    </div>
  );
}
