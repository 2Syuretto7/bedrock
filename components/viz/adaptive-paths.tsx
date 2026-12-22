"use client";

import { useState } from "react";
import {
  ADAPTIVE_METHODS,
  ADAPTIVE_START,
  ADAPTIVE_STEPS,
  ADAPTIVE_STRETCHES,
  adaptivePath,
  show,
  showVec,
  type AdaptiveMethod,
} from "@/lib/viz/optimisation";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -2, yMax: 2 };
const SEARCH = 500;

const VERDICT: Record<AdaptiveMethod, string> = {
  Descent:
    "Descent feels the stretch: its rate must stay below 2/a, and then it crawls along y. The larger a is, the slower it gets.",
  AdaGrad:
    "AdaGrad's path is the same for every a. Its steps shorten as the squares add up, so it needs a large rate here.",
  RMSProp:
    "RMSProp's path is the same for every a. Its steps do not fade, so it reaches the minimum quickly and then jitters about it.",
  Adam: "Adam's path is the same for every a. Its first step has length η in each direction, and its momentum carries it past the minimum and back.",
};

/**
 * Descent, AdaGrad, RMSProp and Adam on ½(ax² + y²) from the same start.
 * Stretching the valley, by making a larger, changes descent's path or
 * makes it run away, and leaves the adaptive methods' paths exactly where
 * they were. Built for the lesson on adaptive methods.
 */
export function AdaptivePaths() {
  const [method, setMethod] = useState<AdaptiveMethod>("Descent");
  const [stretch, setStretch] = useState(10);
  const [eta, setEta] = useState(0.15);
  const [steps, setSteps] = useState(30);
  const long = adaptivePath(method, stretch, eta, SEARCH);
  const path = long.slice(0, steps + 1);
  const point = path[steps];
  const near = long.findIndex((p) => p.every((v) => Math.abs(v) <= 0.1));
  const inView = ([x, y]: readonly [number, number]) => Math.abs(x) <= 3 && Math.abs(y) <= 2;
  const hold = (v: number, most: number) => Math.max(-most, Math.min(most, v));

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Method" options={ADAPTIVE_METHODS} value={method} onChange={setMethod} />
      <Choice code label="a" options={ADAPTIVE_STRETCHES} value={stretch} onChange={setStretch} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="η" value={eta} min={0.01} max={1} step={0.01} onChange={setEta} display={show(eta)} />
        <Slider label="Steps" value={steps} min={0} max={ADAPTIVE_STEPS} onChange={setSteps} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          label={`Level curves of ½(${stretch === 1 ? "" : stretch}x² + y²), with the path of ${steps} steps of ${method === "Descent" ? "gradient descent" : method} from ${showVec(ADAPTIVE_START)}, its points joined by a line, and the minimum at the origin.`}
        >
          {(p) => (
            <>
              {[0.5, 1, 1.5, 2].map((r) => (
                <ellipse
                  key={r}
                  cx={p.x(0)}
                  cy={p.y(0)}
                  rx={p.x(r / Math.sqrt(stretch)) - p.x(0)}
                  ry={p.y(0) - p.y(r)}
                  className="fill-none stroke-ink-faint"
                  strokeWidth={1}
                />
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
          <Reading label="Within 0.1 of the minimum">
            {near < 0 ? `not in ${SEARCH} steps` : `after ${near} ${near === 1 ? "step" : "steps"}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {method === "Descent" && eta * stretch > 2
          ? "The rate is above 2/a, so descent runs away across the valley. Lower it, and progress along y slows with it."
          : VERDICT[method]}{" "}
        The ringed dot is the minimum, the filled dot the latest point.
      </p>
    </div>
  );
}
