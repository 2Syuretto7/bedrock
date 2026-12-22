"use client";

import { useState } from "react";
import { levelCurve, segmentsPath } from "@/lib/viz/multivariable";
import {
  MOMENTUM_METHODS,
  MOMENTUM_VALLEY,
  momentumFactor,
  momentumPath,
  momentumValley,
  show,
  showVec,
  type MomentumMethod,
} from "@/lib/viz/optimisation";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -2, yMax: 2 };
const LEVELS = MOMENTUM_VALLEY.levels.map((c) => levelCurve(momentumValley, c, BOX));

/** A factor per step in words: how the error along one direction changes. */
const behaviour = ({ factor, swings }: { factor: number; swings: boolean }) =>
  factor >= 1.0005
    ? `grows by ${show(factor, 3)} a step`
    : factor > 0.9995
      ? "does not shrink"
      : `${swings ? "swings, " : ""}shrinks by ${show(factor, 3)} a step`;

/**
 * Descent, heavy ball and Nesterov's method down the valley ½(x² + 16y²)
 * from the same start: pick a method, a rate, a momentum and a number of
 * steps. The path is drawn over the level curves, and the readout gives
 * the factor the error shrinks by in the long run along the floor and
 * across the valley, and whether it swings. Built for the lesson on
 * momentum.
 */
export function MomentumPaths() {
  const [method, setMethod] = useState<MomentumMethod>("Heavy ball");
  const [eta, setEta] = useState(0.06);
  const [beta, setBeta] = useState(0.6);
  const [steps, setSteps] = useState(20);
  const path = momentumPath(method, eta, beta, steps);
  const point = path[steps];
  const along = momentumFactor(method, eta, beta, MOMENTUM_VALLEY.flat);
  const across = momentumFactor(method, eta, beta, MOMENTUM_VALLEY.steep);
  const pace = Math.max(along.factor, across.factor);
  const inView = ([x, y]: readonly [number, number]) => Math.abs(x) <= 3 && Math.abs(y) <= 2;
  const hold = (v: number, most: number) => Math.max(-most, Math.min(most, v));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Method" options={MOMENTUM_METHODS} value={method} onChange={setMethod} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider code label="η" value={eta} min={0.01} max={0.2} step={0.01} onChange={setEta} display={show(eta)} />
        <Slider code label="β" value={beta} min={0} max={0.95} step={0.05} onChange={setBeta} display={show(beta)} />
        <Slider label="Steps" value={steps} min={0} max={MOMENTUM_VALLEY.steps} onChange={setSteps} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          label={`Level curves of ${MOMENTUM_VALLEY.text}, with the path of ${steps} steps of ${method === "Descent" ? "gradient descent" : method === "Heavy ball" ? "heavy ball" : "Nesterov's method"} from ${showVec(MOMENTUM_VALLEY.start)}, its points joined by a line, and the minimum at the origin.`}
        >
          {(p) => (
            <>
              {LEVELS.map((segments, k) => (
                <path key={k} d={segmentsPath(segments, p)} className="fill-none stroke-ink-faint" strokeWidth={1} />
              ))}
              <circle cx={p.x(0)} cy={p.y(0)} r={6} className="fill-none stroke-ink" strokeWidth={1.5} />
              <polyline
                points={path.map(([x, y]) => `${p.x(hold(x, 5))},${p.y(hold(y, 4))}`).join(" ")}
                className="fill-none stroke-link"
                strokeWidth={1.5}
              />
              {path.filter(inView).map(([x, y], k) => (
                <circle key={k} cx={p.x(x)} cy={p.y(y)} r={2.5} className="fill-canvas stroke-link" strokeWidth={1} />
              ))}
              {inView(point) && <circle cx={p.x(point[0])} cy={p.y(point[1])} r={4} className="fill-link" />}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Point">
            {inView(point) ? showVec(point, 3) : "out of view"}
          </Reading>
          <Reading code label="f">
            {momentumValley(...point) < 1e6 ? show(momentumValley(...point), 5) : "over a million"}
          </Reading>
          <Reading label="Along the floor">{behaviour(along)}</Reading>
          <Reading label="Across the valley">{behaviour(across)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {pace >= 1.0005
          ? "At these settings the steps run away."
          : pace > 0.9995
            ? "At these settings one direction never closes in."
            : `The slower direction sets the pace: ${show(pace, 3)} a step, so about ${Math.ceil(Math.log(1000) / -Math.log(pace))} steps to shrink the error a thousandfold.`}
        {method === "Descent" ? " Descent has no velocity, so β changes nothing." : ""} The ringed dot is the minimum,
        the filled dot the latest point.
      </p>
    </div>
  );
}
