"use client";

import { useState } from "react";
import {
  LIKELIHOOD_MODELS,
  LIKELIHOOD_NAMES,
  LIKELIHOOD_SIZES,
  likelihoodAt,
  show,
  type LikelihoodModel,
} from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 190;
const PAD = 26;
/** The lowest log-likelihood drawn, below the peak. */
const FLOOR = -6;

/**
 * The log-likelihood of a parameter, less its value at the peak, for three
 * models: coin tosses, waiting times and counts. Slide the parameter and
 * read how much less likely the data are there than at the maximum
 * likelihood estimate; choose forty observations instead of ten and the
 * peak stays put while the curve narrows. The dashed curve is the parabola
 * with the same peak and curvature, whose curvature is the observed
 * information and gives the standard error. Built for the lesson on
 * maximum likelihood.
 */
export function LikelihoodCurve() {
  const [model, setModel] = useState<LikelihoodModel>(LIKELIHOOD_NAMES[0]);
  const [size, setSize] = useState<number>(LIKELIHOOD_SIZES[0]);
  const spec = LIKELIHOOD_MODELS[model];
  const [theta, setTheta] = useState<number>(spec.start);
  const at = likelihoodAt(model, size, theta);
  const pick = (next: LikelihoodModel) => {
    setModel(next);
    setTheta(LIKELIHOOD_MODELS[next].start);
  };

  const x = (t: number) => PAD + ((t - spec.low) / (spec.high - spec.low)) * (WIDTH - 2 * PAD);
  const y = (l: number) => PAD + (Math.min(0, Math.max(l, FLOOR)) / FLOOR) * (HEIGHT - 2 * PAD);
  const steps = 120;
  const grid = Array.from({ length: steps + 1 }, (_, i) => spec.low + ((spec.high - spec.low) * i) / steps);
  const path = (f: (t: number) => number) =>
    grid.map((t, i) => `${i === 0 ? "M" : "L"}${x(t).toFixed(1)},${y(f(t)).toFixed(1)}`).join(" ");
  const curve = path((t) => likelihoodAt(model, size, t).relative);
  const parabola = path((t) => likelihoodAt(model, size, t).quadratic);
  const p = spec.parameter;

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label={`Parameter ${p}`}
        code
        value={theta}
        min={spec.low}
        max={spec.high}
        step={spec.step}
        onChange={setTheta}
        display={show(theta)}
      />
      <Choice label="Model" options={LIKELIHOOD_NAMES} value={model} onChange={pick} />
      <Choice
        label="Observations"
        options={LIKELIHOOD_SIZES}
        value={size as (typeof LIKELIHOOD_SIZES)[number]}
        onChange={setSize}
      />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The log-likelihood of ${p} for ${model.toLowerCase()}, ${size} observations, less its peak value, from ${show(spec.low)} to ${show(spec.high)}. It peaks at 0 at the estimate ${show(at.mle)}; the dashed curve is the parabola with the same curvature.`}
          className="w-full max-w-[340px]"
        >
          <line x1={PAD} y1={y(0)} x2={WIDTH - PAD} y2={y(0)} className="stroke-hairline" />
          <line x1={PAD} y1={y(FLOOR)} x2={WIDTH - PAD} y2={y(FLOOR)} className="stroke-ink-faint" />
          <path d={parabola} fill="none" className="stroke-ink-faint" strokeWidth={1.5} strokeDasharray="4 3" />
          <path d={curve} fill="none" className="stroke-ink" strokeWidth={2} />
          <line x1={x(at.mle)} y1={PAD - 8} x2={x(at.mle)} y2={y(FLOOR)} className="stroke-link" strokeWidth={1.5} />
          <circle cx={x(theta)} cy={y(at.relative)} r={4} className="fill-link" />
          <text x={x(at.mle)} y={PAD - 12} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
            {`${p}̂`}
          </text>
          <text x={PAD - 4} y={y(0) + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            0
          </text>
          <text x={PAD - 4} y={y(FLOOR) + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {FLOOR}
          </text>
          {[spec.low, spec.high].map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {show(t)}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Estimate">{show(at.mle)}</Reading>
          <Reading label="Log-likelihood less peak">{show(at.relative)}</Reading>
          <Reading label="Likelihood ratio">{show(at.ratio)}</Reading>
          <Reading label="Observed information">{show(at.information)}</Reading>
          <Reading label="Standard error">{show(at.se)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`With ${size} observations the likelihood peaks at ${p} = ${show(at.mle)}. At ${p} = ${show(theta)} the log-likelihood is ${show(at.relative)} below the peak, so the data are ${show(at.ratio)} times as likely there. The curvature at the peak, ${show(at.information)}, gives a standard error of ${show(at.se)}. The solid curve is the log-likelihood less its peak; the dashed one is the parabola with the same peak and curvature.`}
      </p>
    </div>
  );
}
