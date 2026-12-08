"use client";

import { useState } from "react";
import { DESCENT_CASES, DESCENT_NAMES, type DescentName, descentSteps, fixed, RUNAWAY } from "@/lib/viz/calculus";
import { Choice, Readout, Reading, Steps } from "./controls";
import { Plane } from "./plane";

const STEPS = 20;

/** A number short enough to read, in scientific form once it is huge or tiny. */
const brief = (x: number) =>
  x !== 0 && (Math.abs(x) >= 1e5 || Math.abs(x) < 1e-4) ? x.toExponential(2).replace("-", "−") : fixed(x, 4);

/**
 * Gradient descent one step at a time on a curve: the dot walks downhill,
 * x ← x − η f′(x), leaving a trail of the points it has visited. The
 * learning rate decides whether it creeps, lands, jumps from side to side
 * or runs away; a curve with two minima shows the start deciding which it
 * finds, and a flat one shows the walk slowing down. Built for the lesson
 * on maxima, minima and gradient descent.
 */
export function DescentSteps() {
  const [name, setName] = useState<DescentName>("x²");
  const [start, setStart] = useState(DESCENT_CASES["x²"].starts[0]);
  const [rate, setRate] = useState(DESCENT_CASES["x²"].rates[0]);
  const [step, setStep] = useState(0);
  const c = DESCENT_CASES[name];
  const points = descentSteps(name, start, rate, STEPS);
  // One frame for each point, the start included.
  const count = points.length;
  const here = points[Math.min(step, count - 1)];
  const next = here.x - rate * here.slope;
  const away = Math.abs(here.x) > RUNAWAY;
  const choose = (n: DescentName, x0: number, eta: number) => {
    setName(n);
    setStart(x0);
    setRate(eta);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Function"
        options={DESCENT_NAMES}
        value={name}
        onChange={(v) => choose(v, DESCENT_CASES[v].starts[0], DESCENT_CASES[v].rates[0])}
      />
      <Choice code label="x₀" options={c.starts} value={start} onChange={(v) => choose(name, v, rate)} />
      <Choice code label="η" options={c.rates} value={rate} onChange={(v) => choose(name, start, v)} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name}, the ${step + 1} points gradient descent has visited, joined in order, and the current point at x = ${brief(here.x)}.`}
        >
          {(p) => (
            <>
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              <polyline
                points={points
                  .slice(0, step + 1)
                  .map((pt) => `${p.x(pt.x)},${p.y(pt.fx)}`)
                  .join(" ")}
                fill="none"
                className="stroke-ink-faint"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
              {points.slice(0, step).map((pt, k) => (
                <circle key={k} cx={p.x(pt.x)} cy={p.y(pt.fx)} r={3} className="fill-canvas stroke-ink-faint" />
              ))}
              <circle cx={p.x(here.x)} cy={p.y(here.fx)} r={5} className="fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label={`x after ${step} ${step === 1 ? "step" : "steps"}`}>
            {brief(here.x)}
          </Reading>
          <Reading code label="f(x)">
            {brief(here.fx)}
          </Reading>
          <Reading code label="slope f′(x)">
            {brief(here.slope)}
          </Reading>
          <Reading code label="next x">
            {away ? "ran away" : brief(next)}
          </Reading>
        </Readout>
      </div>
      <Steps step={Math.min(step, count - 1)} count={count} onStep={setStep} next="Next step" where={`Step ${step}`} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {away
          ? `After ${step} steps x is past a million: with η = ${rate} the steps overshoot by more each time, and the walk has run away. `
          : `The filled dot is the current point, the hollow ones the points before it. The next x is x − η f′(x) = ${brief(here.x)} − ${rate} × ${brief(here.slope)} = ${brief(next)}. `}
        {c.story}
      </p>
    </div>
  );
}
