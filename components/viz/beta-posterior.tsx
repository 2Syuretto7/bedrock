"use client";

import { useState } from "react";
import { BETA_PRIOR_NAMES, BETA_SIZES, betaDensity, betaPosterior, show, type BetaPrior } from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 190;
const PAD = 22;

/**
 * A Beta prior for a coin's chance of heads, dashed, and the posterior
 * after k heads in n tosses, solid, with the 95 per cent credible interval
 * shaded and the maximum likelihood estimate k/n marked. Slide the heads,
 * change the prior and the number of tosses: a confident prior holds the
 * posterior near 1/2 until the data outweigh it. Built for the lesson on
 * Bayesian inference.
 */
export function BetaPosterior() {
  const [n, setN] = useState<number>(BETA_SIZES[0]);
  const [k, setK] = useState(7);
  const [prior, setPrior] = useState<BetaPrior>(BETA_PRIOR_NAMES[1]);
  const heads = Math.min(k, n);
  const at = betaPosterior(prior, n, heads);
  const resize = (next: number) => {
    setK(Math.round((heads / n) * next));
    setN(next);
  };
  const steps = 200;
  const grid = Array.from({ length: steps + 1 }, (_, i) => 0.0025 + (0.995 * i) / steps);
  const post = grid.map((p) => betaDensity(at.posterior[0], at.posterior[1], p));
  const pri = grid.map((p) => betaDensity(at.prior[0], at.prior[1], p));
  const top = Math.max(...post, ...pri);
  const x = (p: number) => PAD + p * (WIDTH - 2 * PAD);
  const base = HEIGHT - PAD;
  const y = (d: number) => base - (d / top) * (HEIGHT - 2 * PAD - 8);
  const path = (ds: number[]) =>
    grid.map((p, i) => `${i === 0 ? "M" : "L"}${x(p).toFixed(1)},${y(ds[i]).toFixed(1)}`).join(" ");
  const inside = grid.filter((p) => p >= at.low && p <= at.high);
  const band =
    inside.length > 1
      ? `M${x(inside[0]).toFixed(1)},${base} ${inside
          .map((p) => `L${x(p).toFixed(1)},${y(betaDensity(at.posterior[0], at.posterior[1], p)).toFixed(1)}`)
          .join(" ")} L${x(inside.at(-1)!).toFixed(1)},${base} Z`
      : "";

  return (
    <div className="flex flex-col gap-4">
      <Slider label="Heads" value={heads} min={0} max={n} onChange={setK} display={`${heads} of ${n}`} />
      <Choice label="Tosses" options={BETA_SIZES} value={n as (typeof BETA_SIZES)[number]} onChange={resize} />
      <Choice label="Prior" options={BETA_PRIOR_NAMES} value={prior} onChange={setPrior} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The prior Beta(${at.prior.join(", ")}) as a dashed curve and the posterior Beta(${at.posterior.join(", ")}) as a solid curve on p from 0 to 1, with the 95 per cent credible interval from ${show(at.low)} to ${show(at.high)} shaded and the maximum likelihood estimate ${show(at.mle)} marked.`}
          className="w-full max-w-[340px]"
        >
          <path d={band} className="fill-link" fillOpacity={0.2} />
          <path d={path(pri)} fill="none" className="stroke-ink-faint" strokeWidth={1.5} strokeDasharray="4 3" />
          <path d={path(post)} fill="none" className="stroke-ink" strokeWidth={2} />
          <line x1={x(at.mle)} y1={PAD - 6} x2={x(at.mle)} y2={base} className="stroke-link" strokeWidth={1.5} />
          <text x={x(at.mle)} y={PAD - 10} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
            k/n
          </text>
          <line x1={PAD} y1={base} x2={WIDTH - PAD} y2={base} className="stroke-ink-faint" />
          {[0, 0.5, 1].map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {t}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Posterior">{`Beta(${at.posterior.join(", ")})`}</Reading>
          <Reading label="Posterior mean">{show(at.mean)}</Reading>
          <Reading label="MAP">{show(at.map)}</Reading>
          <Reading label="Proportion of heads">{show(at.mle)}</Reading>
          <Reading label="95% credible">{`${show(at.low)} to ${show(at.high)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`After ${heads} heads in ${n} tosses the prior Beta(${at.prior.join(", ")}), dashed, becomes the posterior Beta(${at.posterior.join(", ")}), solid. Its mean is ${show(at.mean)}, between the prior's mean and the proportion ${show(at.mle)}, and p lies between ${show(at.low)} and ${show(at.high)} with posterior probability 0.95, the shaded band.`}
      </p>
    </div>
  );
}
