"use client";

import { useState } from "react";
import {
  show,
  WALD_LEVELS,
  WALD_RUNS,
  WALD_SIZES,
  WALD_Z,
  waldCoverage,
  waldRuns,
  type WaldLevel,
} from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 230;
const PAD = 20;

/**
 * Forty Wald intervals for a coin's chance of heads, one from each of forty
 * samples, against the true p. An interval that misses p is drawn dashed
 * and faint, and the readout counts them. The exact coverage, worked out
 * from the binomial law, shows how far the promised level is kept: nearly,
 * for large samples and p near 1/2; far from it for small samples or p near
 * 0 or 1. Built for the lesson on confidence intervals.
 */
export function CoverageIntervals() {
  const [p, setP] = useState(0.5);
  const [n, setN] = useState<number>(WALD_SIZES[1]);
  const [level, setLevel] = useState<WaldLevel>("95%");
  const z = WALD_Z[level];
  const runs = waldRuns(p, n, z);
  const misses = runs.filter((r) => !r.covers).length;
  const coverage = waldCoverage(p, n, z);
  const x = (v: number) => PAD + Math.min(1, Math.max(0, v)) * (WIDTH - 2 * PAD);
  const row = (HEIGHT - 2 * PAD - 12) / WALD_RUNS;

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="True chance of heads"
        value={p}
        min={0.02}
        max={0.98}
        step={0.01}
        onChange={setP}
        display={show(p, 2)}
      />
      <Choice label="Tosses" options={WALD_SIZES} value={n as (typeof WALD_SIZES)[number]} onChange={setN} />
      <Choice label="Level" options={WALD_LEVELS} value={level} onChange={setLevel} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${WALD_RUNS} Wald intervals at ${level} from samples of ${n} tosses, drawn as horizontal lines on a scale from 0 to 1, with the true p, ${show(p, 2)}, as a vertical line. ${misses} of them miss it and are dashed.`}
          className="w-full max-w-[340px]"
        >
          {runs.map((r, i) => {
            const y = PAD + 4 + i * row;
            return (
              <line
                key={i}
                x1={x(r.lo)}
                y1={y}
                x2={Math.max(x(r.hi), x(r.lo) + 1)}
                y2={y}
                className={r.covers ? "stroke-ink-secondary" : "stroke-ink-faint"}
                strokeWidth={r.covers ? 2 : 1.5}
                strokeDasharray={r.covers ? undefined : "3 2"}
              />
            );
          })}
          <line x1={x(p)} y1={PAD - 6} x2={x(p)} y2={HEIGHT - PAD - 4} className="stroke-link" strokeWidth={1.5} />
          <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          {[0, 0.5, 1].map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 4}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {t}
            </text>
          ))}
          <text x={x(p)} y={PAD - 9} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
            p
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Promised">{level}</Reading>
          <Reading label="Exact coverage">{`${show(coverage * 100, 1)}%`}</Reading>
          <Reading label="Missed in this run">{`${misses} of ${WALD_RUNS}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`With ${n} tosses and p = ${show(p, 2)}, ${misses} of these ${WALD_RUNS} intervals miss p; the dashed lines are the misses. Over every possible sample, the ${level} Wald interval covers p with chance ${show(coverage * 100, 1)} per cent.`}
      </p>
    </div>
  );
}
