"use client";

import { useState } from "react";
import { DART_TARGETS, DART_TARGET_NAMES, darts, show } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const SIZE = 240;
const PAD = 12;
const SIDE = SIZE - 2 * PAD;

/** The boundary of each target in the square, as an SVG path. */
const BOUNDARY: Record<string, string> = {
  "Quarter circle": `M${PAD},${PAD} A${SIDE},${SIDE} 0 0 1 ${PAD + SIDE},${PAD + SIDE}`,
  "Under y = x²": Array.from({ length: 41 }, (_, i) => {
    const x = i / 40;
    return `${i === 0 ? "M" : "L"}${(PAD + x * SIDE).toFixed(1)},${(PAD + SIDE - x * x * SIDE).toFixed(1)}`;
  }).join(" "),
};

/**
 * Darts thrown uniformly at the unit square, from a seeded generator so
 * that a run can be seen again. Darts that land in the target are filled
 * discs, the rest hollow rings. The readout gives the Monte Carlo estimate
 * from the share of hits, its standard error and 95 per cent interval,
 * whether the interval covers the truth, and how many of 100 runs' do.
 * Built for the lesson on Monte Carlo.
 */
export function MonteCarloDarts() {
  const [target, setTarget] = useState(DART_TARGET_NAMES[0]);
  const [run, setRun] = useState(1);
  const [n, setN] = useState(100);
  const at = darts(target, run, n);
  const what = DART_TARGETS[target].estimates;
  const small = n > 400;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Target" options={DART_TARGET_NAMES} value={target} onChange={setTarget} />
      <Choice label="Run" options={[1, 2, 3, 4, 5]} value={run} onChange={setRun} />
      <Slider label="Darts n" value={n} min={10} max={2000} step={10} onChange={setN} display={String(n)} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`${n} darts in the unit square; ${at.hits} land in the region ${target === "Quarter circle" ? "inside the quarter circle" : "under the curve y = x²"}, drawn as filled discs, and the rest as hollow rings.`}
          className="w-full max-w-[240px]"
        >
          <rect x={PAD} y={PAD} width={SIDE} height={SIDE} className="fill-none stroke-ink-faint" />
          {at.points.map((p, i) =>
            p.hit ? (
              <circle
                key={i}
                cx={PAD + p.x * SIDE}
                cy={PAD + SIDE - p.y * SIDE}
                r={small ? 1.2 : 2}
                className="fill-link stroke-none"
              />
            ) : (
              <circle
                key={i}
                cx={PAD + p.x * SIDE}
                cy={PAD + SIDE - p.y * SIDE}
                r={small ? 1.2 : 2}
                className="fill-none stroke-ink-secondary"
                strokeWidth={0.6}
              />
            ),
          )}
          <path d={BOUNDARY[target]} className="fill-none stroke-ink" strokeWidth={1.5} />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Hits">{`${at.hits} of ${n}`}</Reading>
          <Reading code label={`Estimate of ${what}`}>
            {show(at.estimate, 4)}
          </Reading>
          <Reading label="Standard error">{show(at.se, 4)}</Reading>
          <Reading label="95% interval">{`${show(at.low, 4)} to ${show(at.high, 4)}`}</Reading>
          <Reading label="Truth">{show(at.truth, 4)}</Reading>
          <Reading label="Covers the truth">{at.covers ? "Yes" : "No"}</Reading>
          <Reading label="Runs covering">{`${at.covered} of ${at.runs}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Of ${n} darts, ${at.hits} land in the target, a share of ${show(at.share, 4)}, so the estimate of ${what} is ${show(at.estimate, 4)}, against a true ${show(at.truth, 4)}. Its standard error is ${show(at.se, 4)}, and the 95 per cent interval, ${show(at.low, 4)} to ${show(at.high, 4)}, ${at.covers ? "covers" : "misses"} the truth. Across 100 runs of ${n} darts, ${at.covered} intervals cover it. Four times the darts halve the standard error.`}
      </p>
    </div>
  );
}
