"use client";

import { useState } from "react";
import { levelCurve, segmentsPath } from "@/lib/viz/multivariable";
import {
  show,
  showVec,
  TWO_WEIGHT_NAMES,
  TWO_WEIGHT_STARTS,
  TWO_WEIGHT_STEPS,
  twoWeightLoss,
  twoWeightPath,
  type Point,
  type TwoWeightStart,
} from "@/lib/viz/optimisation";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };
const LEVELS = [0.1, 0.3, 0.5, 1, 2, 5, 10].map((c) => levelCurve(twoWeightLoss, c, BOX, 90));
const SETTLED = 1e-4;

/**
 * Descent on ½(ab − 1)², the loss of a network with two weights in a row:
 * its level curves, the valley of minima ab = 1 and the saddle at the
 * origin, with a start, a learning rate and a number of steps to choose.
 * The readout sets the sharpness where the point stands against 2/η, the
 * most a minimum may have to hold it. Built for the lesson on non-convex
 * landscapes.
 */
export function TwoWeights() {
  const [start, setStart] = useState<TwoWeightStart>("Near the saddle");
  const [eta, setEta] = useState(0.2);
  const [steps, setSteps] = useState(20);
  const whole = twoWeightPath(start, eta, TWO_WEIGHT_STEPS);
  const path = whole.slice(0, steps + 1);
  const { point, loss, sharpness } = path[steps];
  const limit = 2 / eta;
  const settled = whole.findIndex((_, k) => whole.slice(k).every((at) => at.loss < SETTLED));
  const gone = whole.some(({ point: [a, b] }) => Math.abs(a) > 10 || Math.abs(b) > 10);
  const inView = ([a, b]: Point) => Math.abs(a) <= 3 && Math.abs(b) <= 3;
  const hold = (v: number) => Math.max(-6, Math.min(6, v));
  const end = whole[TWO_WEIGHT_STEPS];
  const verdict = gone
    ? "At this rate the steps run away: the valley near this start is too sharp to hold the point, and the bounce is too large to land anywhere flatter."
    : settled < 0
      ? `After ${TWO_WEIGHT_STEPS} steps it has still not settled: ${limit <= 2 ? "every minimum has a sharpness of at least 2, and that is no less than 2/η." : "it is still bouncing across the valley."}`
      : `It settles after ${settled} steps, at ${showVec(end.point)}, where the sharpness is ${show(end.sharpness)}, below 2/η = ${show(limit)}.${start === "Unbalanced" && eta >= 0.25 ? " The sharp end of the valley beside the start would not hold it, so it bounced to a flatter place." : ""}`;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Start" options={TWO_WEIGHT_NAMES} value={start} onChange={setStart} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="η" value={eta} min={0.05} max={1} step={0.05} onChange={setEta} display={show(eta)} />
        <Slider label="Steps" value={steps} min={0} max={TWO_WEIGHT_STEPS} onChange={setSteps} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          label={`Level curves of ½(ab − 1)², with the valley of minima ab = 1 in two branches, the saddle at the origin, and the path of ${steps} steps of descent from ${showVec(TWO_WEIGHT_STARTS[start])}.`}
        >
          {(p) => (
            <>
              {LEVELS.map((segments, k) => (
                <path key={k} d={segmentsPath(segments, p)} className="fill-none stroke-ink-faint" strokeWidth={1} />
              ))}
              {[1, -1].map((side) => (
                <polyline
                  key={side}
                  points={Array.from({ length: 81 }, (_, k) => 3 ** (k / 40 - 1) * side)
                    .map((a) => `${p.x(a)},${p.y(1 / a)}`)
                    .join(" ")}
                  className="fill-none stroke-ink"
                  strokeWidth={3}
                />
              ))}
              <path
                d={`M${p.x(0) - 5},${p.y(0) - 5} l10,10 m0,-10 l-10,10`}
                className="fill-none stroke-ink"
                strokeWidth={1.5}
              />
              <polyline
                points={path.map(({ point: [a, b] }) => `${p.x(hold(a))},${p.y(hold(b))}`).join(" ")}
                className="fill-none stroke-link"
                strokeWidth={1.5}
              />
              {path
                .filter((at) => inView(at.point))
                .map(({ point: [a, b] }, k) => (
                  <circle key={k} cx={p.x(a)} cy={p.y(b)} r={2.5} className="fill-canvas stroke-link" strokeWidth={1} />
                ))}
              {inView(point) && <circle cx={p.x(point[0])} cy={p.y(point[1])} r={4} className="fill-link" />}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="(a, b)">
            {inView(point) ? showVec(point) : "out of view"}
          </Reading>
          <Reading label="Loss">{loss < 1e4 ? show(loss, 4) : "over ten thousand"}</Reading>
          <Reading label="Sharpness here">{sharpness < 1e4 ? show(sharpness) : "over ten thousand"}</Reading>
          <Reading code label="2/η">
            {show(limit)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict} The cross is the saddle, and the filled dot the latest point.
      </p>
    </div>
  );
}
