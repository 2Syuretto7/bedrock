"use client";

import { useState } from "react";
import { PERMUTATION_NAMES, PERMUTATION_SETS, permutationTest, show, type PermutationSet } from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 170;
const PAD = 22;
const BINS = 24;

/**
 * A permutation test counted out in full: the difference of means for
 * every way of splitting the pooled values into two groups of the same
 * sizes, as a histogram, with the observed split's difference marked.
 * Shift group B and the observed difference moves through the histogram;
 * the p-value is the share of splits at least as extreme. Built for the
 * lesson on comparing groups.
 */
export function PermutationTest() {
  const [name, setName] = useState<PermutationSet>(PERMUTATION_NAMES[0]);
  const spec = PERMUTATION_SETS[name];
  const [shift, setShift] = useState<number>(spec.start);
  const at = permutationTest(name, shift);
  const choose = (next: PermutationSet) => {
    setName(next);
    setShift(PERMUTATION_SETS[next].start);
  };
  const reach = Math.max(...at.diffs.map(Math.abs), Math.abs(at.observed)) * 1.05;
  const width = (2 * reach) / BINS;
  const counts = new Array<number>(BINS).fill(0);
  for (const d of at.diffs) counts[Math.min(BINS - 1, Math.floor((d + reach) / width))]++;
  const top = Math.max(...counts);
  const x = (v: number) => PAD + ((v + reach) / (2 * reach)) * (WIDTH - 2 * PAD);
  const base = HEIGHT - PAD;
  const barWidth = (WIDTH - 2 * PAD) / BINS;

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Shift group B by"
        value={shift}
        min={spec.low}
        max={spec.high}
        step={spec.step}
        onChange={setShift}
        display={show(shift, 1)}
      />
      <Choice label="Data" options={PERMUTATION_NAMES} value={name} onChange={choose} />
      <p className="text-small text-ink-secondary">
        {`Group A: ${at.a.join(", ")}. Group B: ${at.b.map((v) => show(v, 1)).join(", ")}.`}
      </p>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`A histogram of the difference of means for all ${at.count} ways of splitting the values into two groups, from ${show(-reach, 1)} to ${show(reach, 1)}, with the observed difference, ${show(at.observed, 2)}, marked by a line.`}
          className="w-full max-w-[340px]"
        >
          {counts.map((c, i) => {
            const mid = -reach + (i + 0.5) * width;
            const h = top === 0 ? 0 : (c / top) * (HEIGHT - 2 * PAD - 10);
            const extreme = mid >= at.observed;
            return c > 0 ? (
              <rect
                key={i}
                x={PAD + i * barWidth + 0.5}
                y={base - h}
                width={barWidth - 1}
                height={h}
                className={extreme ? "fill-link" : "fill-ink-faint"}
                fillOpacity={extreme ? 0.6 : 0.5}
              />
            ) : null;
          })}
          <line x1={PAD} y1={base} x2={WIDTH - PAD} y2={base} className="stroke-ink-faint" />
          <line x1={x(at.observed)} y1={PAD - 6} x2={x(at.observed)} y2={base} className="stroke-ink" strokeWidth={2} />
          <text
            x={x(at.observed)}
            y={PAD - 10}
            textAnchor="middle"
            className="fill-ink-faint font-mono text-mono-label"
          >
            observed
          </text>
          <text x={x(0)} y={HEIGHT - 6} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
            0
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Observed A − B">{show(at.observed, 2)}</Reading>
          <Reading label="Splits">{String(at.count)}</Reading>
          <Reading label="At least as large">{String(at.upper)}</Reading>
          <Reading label="One-sided p-value">{show(at.p)}</Reading>
          <Reading label="Two-sided p-value">{show(at.p2)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Group A's mean is ${show(at.observed, 2)} above group B's. Of all ${at.count} ways to split the pooled values into groups of the same sizes, ${at.upper} give a difference at least that large, so the one-sided p-value is ${show(at.p)}; counting both directions, ${at.both} splits and a two-sided p-value of ${show(at.p2)}. The bars at or beyond the line are filled.`}
      </p>
    </div>
  );
}
