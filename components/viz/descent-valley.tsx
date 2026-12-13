"use client";

import { useState } from "react";
import {
  DESCENT_STEPS,
  descentAt,
  levelCurve,
  segmentsPath,
  show,
  showVec,
  valley,
  VALLEY_LEVELS,
  VALLEY_NAMES,
  VALLEYS,
  type ValleyName,
} from "@/lib/viz/multivariable";
import { Choice, Readout, Reading, Slider, Steps } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };

const VERDICT = {
  creeps:
    "Both factors lie between 0 and 1: every step moves the point the same way along each eigenvector, and it creeps in. The factor nearer 1 sets the pace.",
  zigzags:
    "The steep direction's factor is negative but above −1: the point jumps from side to side across the valley as it closes in.",
  bounces:
    "The steep direction's factor is −1: the point jumps between the same two sides of the valley for ever. This rate is exactly 2/λmax.",
  diverges:
    "The steep direction's factor is below −1: each jump across the valley is longer than the last, and the steps run away. The rate is above 2/λmax.",
} as const;

/**
 * Gradient descent on a quadratic valley ½xᵀHx: pick the valley and the
 * learning rate, then step. The path is drawn over the level curves, and
 * the readout gives the Hessian's eigenvalues, the condition number, the
 * factor 1 − ηλ each eigen-direction's error is multiplied by at every
 * step, and the limits 2/λmax and 2/(λmin + λmax). Built for the lesson on
 * descent in many dimensions.
 */
export function DescentValley() {
  const [name, setName] = useState<ValleyName>("Narrow");
  const [eta, setEta] = useState(0.15);
  const [step, setStep] = useState(0);
  const at = descentAt(name, eta, step);
  const f = valley(name);
  const pick = (n: ValleyName) => {
    setName(n);
    setStep(0);
  };
  const rate = (v: number) => {
    setEta(v);
    setStep(0);
  };
  const inView = (p: readonly number[]) => p.every((v) => Math.abs(v) <= 3);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Valley" options={VALLEY_NAMES} value={name} onChange={pick} />
      <p className="text-small text-ink-secondary">{VALLEYS[name].text}</p>
      <Slider code label="η" value={eta} min={0.01} max={0.22} step={0.01} onChange={rate} display={show(eta)} />
      <Steps
        step={step}
        count={DESCENT_STEPS + 1}
        onStep={setStep}
        next="Step"
        where={`${step} of ${DESCENT_STEPS} steps`}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          every={1}
          label={`Level curves of ${VALLEYS[name].text}, with the path of ${step} steps of gradient descent at rate ${show(eta)} from ${showVec(at.path[0])}, its points joined by a line, and the minimum at the origin.`}
        >
          {(p) => (
            <>
              {VALLEY_LEVELS.map((c) => (
                <path
                  key={c}
                  d={segmentsPath(levelCurve(f, c, BOX), p)}
                  className="fill-none stroke-ink-faint"
                  strokeWidth={1}
                />
              ))}
              <circle cx={p.x(0)} cy={p.y(0)} r={6} className="fill-none stroke-ink" strokeWidth={1.5} />
              <polyline
                points={at.path
                  .map(([x, y]) => [Math.max(-4, Math.min(4, x)), Math.max(-4, Math.min(4, y))])
                  .map(([x, y]) => `${p.x(x)},${p.y(y)}`)
                  .join(" ")}
                className="fill-none stroke-link"
                strokeWidth={1.5}
              />
              {at.path.filter(inView).map(([x, y], k) => (
                <circle key={k} cx={p.x(x)} cy={p.y(y)} r={2.5} className="fill-canvas stroke-link" strokeWidth={1} />
              ))}
              {inView(at.point) && <circle cx={p.x(at.point[0])} cy={p.y(at.point[1])} r={4} className="fill-link" />}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Point">
            {inView(at.point) ? showVec(at.point, 3) : "out of view"}
          </Reading>
          <Reading code label="f">
            {at.value < 1e6 ? show(at.value, 4) : "over a million"}
          </Reading>
          <Reading code label="λmin, λmax">
            {showVec(at.eigen)}
          </Reading>
          <Reading code label="κ">
            {show(at.kappa)}
          </Reading>
          <Reading code label="1 − ηλ">
            {showVec(at.factors, 3)}
          </Reading>
          <Reading code label="2/λmax">
            {show(at.limit, 3)}
          </Reading>
          <Reading code label="Best η">
            {show(at.best, 3)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {VERDICT[at.verdict]} The ringed dot is the minimum, the filled dot the latest point.
      </p>
    </div>
  );
}
