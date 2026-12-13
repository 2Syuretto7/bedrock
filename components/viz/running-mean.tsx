"use client";

import { useMemo, useState } from "react";
import { MEAN_LAWS, MEAN_LAW_NAMES, lawOfLargeNumbers, runningMeans, show, type MeanLaw } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 190;
const PAD = 28;
const LONGEST = 400;
const RUNS = [1, 2, 3, 4, 5] as const;
const EPSILONS = [0.05, 0.1, 0.25] as const;

/** How far either side of the mean the plot reaches, for each law. */
const REACH: Record<MeanLaw, number> = {
  "Fair die": 2.5,
  "Fair coin": 0.5,
  "Uniform on [0, 1]": 0.5,
  "A rare win": 0.4,
};

/**
 * The running mean of draws from a law, from a seeded generator, against
 * the number of draws, with a band of width ε either side of the law's
 * mean. A slider picks n; the readout gives the mean of the first n draws,
 * Chebyshev's bound σ²/(nε²) on the chance of landing outside the band, and
 * how many of 200 runs actually did. Built for the lesson on the law of
 * large numbers.
 */
export function RunningMean() {
  const [law, setLaw] = useState<MeanLaw>(MEAN_LAW_NAMES[0]);
  const [run, setRun] = useState<number>(1);
  const [eps, setEps] = useState<number>(0.1);
  const [n, setN] = useState(50);
  const { mean } = MEAN_LAWS[law];
  const means = useMemo(() => runningMeans(law, run, LONGEST), [law, run]);
  const at = useMemo(() => lawOfLargeNumbers(law, n, eps), [law, n, eps]);
  const reach = REACH[law];
  const x = (k: number) => PAD + ((k - 1) / (LONGEST - 1)) * (WIDTH - 2 * PAD);
  const y = (m: number) => {
    const clipped = Math.max(mean - reach, Math.min(mean + reach, m));
    return HEIGHT / 2 - ((clipped - mean) / reach) * (HEIGHT / 2 - PAD);
  };
  const path = means.map((m, i) => `${i === 0 ? "M" : "L"}${x(i + 1).toFixed(1)},${y(m).toFixed(1)}`).join(" ");
  const current = means[n - 1];
  const off = Math.abs(current - mean);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Law of each draw" options={MEAN_LAW_NAMES} value={law} onChange={setLaw} />
      <Choice label="Run" options={RUNS} value={run} onChange={setRun} />
      <Choice code label="Band ε" options={EPSILONS} value={eps} onChange={setEps} />
      <Slider label="Draws n" value={n} min={1} max={LONGEST} onChange={setN} display={String(n)} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The mean of the first k draws, for k from 1 to ${LONGEST}, as a line, with the law's mean ${show(mean)} as a level line and a band ${show(eps, 2)} either side of it. A vertical mark is at k = ${n}, where the mean is ${show(current)}.`}
          className="w-full max-w-[340px]"
        >
          <rect
            x={PAD}
            y={y(mean + eps)}
            width={WIDTH - 2 * PAD}
            height={y(mean - eps) - y(mean + eps)}
            className="fill-link"
            fillOpacity={0.15}
          />
          <line x1={PAD} y1={y(mean)} x2={WIDTH - PAD} y2={y(mean)} className="stroke-ink-faint" />
          <path d={path} className="fill-none stroke-ink-secondary" strokeWidth={1.5} />
          <line x1={x(n)} y1={PAD - 8} x2={x(n)} y2={HEIGHT - PAD + 8} className="stroke-link" strokeWidth={1.5} />
          <text x={PAD} y={HEIGHT - 6} className="fill-ink-faint font-mono text-mono-label">
            1
          </text>
          <text x={WIDTH - PAD} y={HEIGHT - 6} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {LONGEST}
          </text>
          <text x={WIDTH - PAD} y={y(mean) - 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {`μ = ${show(mean)}`}
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label={`Mean of ${n} draws`}>{show(current)}</Reading>
          <Reading
            code
            label="Distance from μ"
          >{`${show(off)}, ${off >= eps ? "outside" : "inside"} the band`}</Reading>
          <Reading code label="σ/√n">
            {show(at.sd)}
          </Reading>
          <Reading label="Chebyshev's bound">{show(at.bound)}</Reading>
          <Reading label="Runs outside">{`${at.far} of ${at.runs}, ${show(at.frequency)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`After ${n} draws the running mean is ${show(current)}, ${show(off)} from the law's mean ${show(mean)}, ${off >= eps ? "outside" : "inside"} the shaded band of ${show(eps, 2)} either side. Its standard deviation is σ/√n = ${show(at.sd)}, so Chebyshev's inequality says it lands outside the band with chance at most ${show(at.bound)}; of 200 runs, ${at.far} did. As n grows the bound falls to 0, which is the weak law of large numbers.`}
      </p>
    </div>
  );
}
