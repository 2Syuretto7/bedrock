"use client";

import { useState } from "react";
import { dataSummary, show, SUMMARY_NAMES, SUMMARY_SETS, type SummarySet } from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 170;
const PAD = 24;

/**
 * A data set as dots on a number line, with its last value on a slider.
 * Below the dots, a box from the lower to the upper quartile with the
 * median across it; above them, the mean with a band one standard
 * deviation either side. Drag the last value far out and the mean and the
 * band follow it, while the median and the box hardly move. Built for the
 * lesson on describing data.
 */
export function DataSummary() {
  const [name, setName] = useState<SummarySet>(SUMMARY_NAMES[0]);
  const set = SUMMARY_SETS[name];
  const [last, setLast] = useState<number>(set.start);
  const choose = (next: SummarySet) => {
    setName(next);
    setLast(SUMMARY_SETS[next].start);
  };
  const at = dataSummary(name, last);
  const lo = Math.min(set.low, ...at.sorted, at.mean - at.sd);
  const hi = Math.max(set.high, ...at.sorted, at.mean + at.sd);
  const x = (v: number) => PAD + ((v - lo) / (hi - lo)) * (WIDTH - 2 * PAD);
  const axis = HEIGHT - 34;
  const dots = HEIGHT / 2 - 6;
  const outside = at.outliers.length;
  // Dots at the same value stack upwards.
  const seen = new Map<number, number>();
  const placed = at.sorted.map((v) => {
    const k = seen.get(v) ?? 0;
    seen.set(v, k + 1);
    return { v, y: dots - k * 9 };
  });

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Last value"
        value={last}
        min={set.low}
        max={set.high}
        step={set.step}
        onChange={setLast}
        display={String(last)}
      />
      <Choice label="Data" options={SUMMARY_NAMES} value={name} onChange={choose} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${at.n} values as dots on a number line from ${show(lo)} to ${show(hi)}: ${at.sorted.join(", ")}. A box below them runs from the lower quartile ${show(at.q1)} to the upper quartile ${show(at.q3)}, with the median ${show(at.median)} across it. The mean, ${show(at.mean)}, is a line above the dots, with a band from ${show(at.mean - at.sd)} to ${show(at.mean + at.sd)}, one standard deviation either side.`}
          className="w-full max-w-[340px]"
        >
          <rect
            x={x(at.mean - at.sd)}
            y={12}
            width={x(at.mean + at.sd) - x(at.mean - at.sd)}
            height={14}
            className="fill-link"
            fillOpacity={0.15}
          />
          <line x1={x(at.mean)} y1={8} x2={x(at.mean)} y2={dots + 4} className="stroke-ink" strokeWidth={2} />
          <text
            x={Math.min(WIDTH - PAD, Math.max(PAD, x(at.mean)))}
            y={8}
            textAnchor="middle"
            className="fill-ink-faint font-mono text-mono-label"
          >
            mean
          </text>
          {placed.map(({ v, y }, i) => (
            <circle key={i} cx={x(v)} cy={y} r={3.5} className="fill-ink-secondary" />
          ))}
          <rect
            x={x(at.q1)}
            y={dots + 14}
            width={Math.max(1, x(at.q3) - x(at.q1))}
            height={18}
            className="fill-none stroke-ink-secondary"
            strokeWidth={1.5}
          />
          <line
            x1={x(at.median)}
            y1={dots + 12}
            x2={x(at.median)}
            y2={dots + 34}
            className="stroke-link"
            strokeWidth={2.5}
          />
          <line x1={PAD} y1={axis + 8} x2={WIDTH - PAD} y2={axis + 8} className="stroke-ink-faint" />
          <text x={PAD} y={HEIGHT - 6} className="fill-ink-faint font-mono text-mono-label">
            {show(lo)}
          </text>
          <text x={WIDTH - PAD} y={HEIGHT - 6} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {show(hi)}
          </text>
          <text x={WIDTH / 2} y={HEIGHT - 6} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
            median and quartiles
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Mean">{show(at.mean, 2)}</Reading>
          <Reading label="Median">{show(at.median, 2)}</Reading>
          <Reading label="Quartiles">{`${show(at.q1, 2)} and ${show(at.q3, 2)}`}</Reading>
          <Reading label="IQR">{show(at.iqr, 2)}</Reading>
          <Reading label="SD, dividing by the count">{show(at.sd, 2)}</Reading>
          <Reading label="Beyond the fences">{outside === 0 ? "none" : at.outliers.join(", ")}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`With the last value at ${last}, the mean is ${show(at.mean, 2)} and the median ${show(at.median, 2)}. The quartiles are ${show(at.q1, 2)} and ${show(at.q3, 2)}, so the fences of the 1.5 × IQR rule sit at ${show(at.fences[0], 2)} and ${show(at.fences[1], 2)}, and ${outside === 0 ? "no value lies beyond them" : `${at.outliers.join(", ")} ${outside === 1 ? "lies" : "lie"} beyond them`}. The standard deviation is ${show(at.sd, 2)}: like the mean, it follows a far value, while the median and the box barely move.`}
      </p>
    </div>
  );
}
