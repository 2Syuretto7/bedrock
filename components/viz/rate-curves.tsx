"use client";

import { useState } from "react";
import { RATE_NAMES, RATE_STEPS, rateBound, rateErrors, show, type RateFunction } from "@/lib/viz/optimisation";
import { Choice, Readout, Reading, Slider } from "./controls";
import { LogPlot } from "./log-plot";

const ERRORS = Object.fromEntries(RATE_NAMES.map((name) => [name, rateErrors(name)])) as Record<RateFunction, number[]>;
const STEPS = Array.from({ length: RATE_STEPS + 1 }, (_, k) => k);

/** A share of the first error, in full while it is large enough to read and as a power of ten after that. */
const share = (v: number) => {
  if (v >= 0.001) return show(v, 4);
  const power = Math.floor(Math.log10(v));
  return `${show(v / 10 ** power, 1)} × 10^−${-power}`;
};

/**
 * The error of gradient descent at η = 1/L on a log scale, as a share of
 * the first error, for three quadratics and for x⁴, which is flat at its
 * minimum. The chosen function's curve is in ink with the theorem's bound
 * dashed, the others are faint; slide along the steps to read the error,
 * the bound and the factor of the next step. Built for the lesson on how
 * fast gradient descent converges.
 */
export function RateCurves() {
  const [name, setName] = useState<RateFunction>("κ = 10");
  const [step, setStep] = useState(20);
  const errors = ERRORS[name];
  const factor = step < RATE_STEPS ? errors[step + 1] / errors[step] : errors[step] / errors[step - 1];
  const flat = name === "x⁴";

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="FUNCTION" options={RATE_NAMES} value={name} onChange={setName} />
      <Slider label="Steps" value={step} min={0} max={RATE_STEPS} onChange={setStep} />
      <div className="flex flex-wrap items-start gap-6">
        <LogPlot
          steps={RATE_STEPS}
          high={0}
          low={-8}
          marks={[0, 25, 50, 75, 100]}
          label={`The error as a share of the first error, on a log scale against the number of steps, for ${name}. After ${step} steps it is ${share(errors[step])}, and the bound is ${share(rateBound(name, step))}.`}
        >
          {(p) => (
            <>
              {RATE_NAMES.filter((other) => other !== name).map((other) => (
                <path key={other} d={p.line(ERRORS[other])} fill="none" className="stroke-ink-faint" strokeWidth={1} />
              ))}
              <path
                d={p.line(STEPS.map((k) => rateBound(name, k)))}
                fill="none"
                className="stroke-link"
                strokeWidth={1.5}
                strokeDasharray="5 3"
              />
              <path d={p.line(errors)} fill="none" className="stroke-ink" strokeWidth={2} />
              <circle cx={p.x(step)} cy={p.y(errors[step])} r={4} className="fill-ink" />
            </>
          )}
        </LogPlot>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Error">{share(errors[step])}</Reading>
          <Reading label="Bound">{share(rateBound(name, step))}</Reading>
          <Reading label={step < RATE_STEPS ? "The next step multiplies it by" : "The last step multiplied it by"}>
            {show(factor, 3)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {flat
          ? "x⁴ is convex but flat at its minimum. The factor creeps up towards 1, so the curve keeps bending: every further digit costs more steps than the last."
          : "The curve is a straight line after the first step: the same factor every time. The dashed bound is a straight line too, and the error is never above it."}{" "}
        The solid line is the error, the dashed one the theorem&apos;s bound, and the faint ones the other functions.
      </p>
    </div>
  );
}
