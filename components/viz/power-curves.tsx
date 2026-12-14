"use client";

import { useState } from "react";
import { POWER_LEVELS, POWER_SIZES, powerAt, show, type PowerLevel } from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 190;
const PAD = 22;
const LOW = -1.2;
const HIGH = 1.8;

/**
 * The sampling distribution of the mean under the null hypothesis μ = 0
 * and under a true mean δ, for a one-sided z-test with σ = 1. The test
 * rejects to the right of the critical line: the null curve's area there
 * is α, hatched, and the true curve's area there is the power, filled.
 * Slide δ, change n and α, and watch the power move. Built for the lesson
 * on hypothesis tests.
 */
export function PowerCurves() {
  const [delta, setDelta] = useState(0.3);
  const [n, setN] = useState<number>(POWER_SIZES[1]);
  const [level, setLevel] = useState<PowerLevel>("0.05");
  const at = powerAt(delta, n, level);
  const x = (v: number) => PAD + ((v - LOW) / (HIGH - LOW)) * (WIDTH - 2 * PAD);
  const top = at.null(0);
  const base = HEIGHT - PAD;
  const y = (d: number) => base - (d / top) * (HEIGHT - 2 * PAD - 8);
  const steps = 150;
  const grid = Array.from({ length: steps + 1 }, (_, i) => LOW + ((HIGH - LOW) * i) / steps);
  const line = (f: (v: number) => number) =>
    grid.map((v, i) => `${i === 0 ? "M" : "L"}${x(v).toFixed(1)},${y(f(v)).toFixed(1)}`).join(" ");
  const area = (f: (v: number) => number) => {
    const right = grid.filter((v) => v >= at.critical);
    if (right.length === 0) return "";
    const from = Math.max(at.critical, LOW);
    return `M${x(from).toFixed(1)},${base} L${x(from).toFixed(1)},${y(f(from)).toFixed(1)} ${right
      .map((v) => `L${x(v).toFixed(1)},${y(f(v)).toFixed(1)}`)
      .join(" ")} L${x(HIGH).toFixed(1)},${base} Z`;
  };

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="True effect δ"
        value={delta}
        min={0}
        max={1}
        step={0.05}
        onChange={setDelta}
        display={show(delta, 2)}
      />
      <Choice label="Sample size n" options={POWER_SIZES} value={n as (typeof POWER_SIZES)[number]} onChange={setN} />
      <Choice label="Level α" options={POWER_LEVELS} value={level} onChange={setLevel} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Two normal curves for the sample mean, under the null hypothesis centred at 0 and under the truth centred at ${show(delta, 2)}, with the test rejecting to the right of ${show(at.critical)}. The power, ${show(at.power)}, is the true curve's area beyond that line.`}
          className="w-full max-w-[340px]"
        >
          <defs>
            <pattern id="power-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="4" className="stroke-ink-faint" strokeWidth={1.5} />
            </pattern>
          </defs>
          <path d={area(at.truth)} className="fill-link" fillOpacity={0.25} />
          <path d={area(at.null)} fill="url(#power-hatch)" />
          <path d={line(at.null)} fill="none" className="stroke-ink-faint" strokeWidth={1.5} strokeDasharray="4 3" />
          <path d={line(at.truth)} fill="none" className="stroke-ink" strokeWidth={2} />
          <line
            x1={x(at.critical)}
            y1={PAD - 6}
            x2={x(at.critical)}
            y2={base}
            className="stroke-link"
            strokeWidth={1.5}
          />
          <line x1={PAD} y1={base} x2={WIDTH - PAD} y2={base} className="stroke-ink-faint" />
          {[-1, 0, 1].map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {String(t).replace("-", "−")}
            </text>
          ))}
          <text
            x={x(at.critical)}
            y={PAD - 10}
            textAnchor="middle"
            className="fill-ink-faint font-mono text-mono-label"
          >
            reject
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Reject when the mean exceeds">{show(at.critical)}</Reading>
          <Reading label="Type I error α">{show(at.alpha)}</Reading>
          <Reading label="Power">{show(at.power)}</Reading>
          <Reading label="Type II error β">{show(at.beta)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`With ${n} draws the test at level ${level} rejects when the sample mean exceeds ${show(at.critical)}. The dashed curve is the mean's law if μ = 0, and its hatched tail is α. The solid curve is its law if μ = ${show(delta, 2)}, and its filled tail, the power, is ${show(at.power)}, so a real effect of that size is missed with chance ${show(at.beta)}.`}
      </p>
    </div>
  );
}
