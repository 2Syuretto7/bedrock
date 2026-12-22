"use client";

import type { ReactNode } from "react";

const WIDTH = 340;
const HEIGHT = 220;
const LEFT = 48;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 24;

/** A whole number as a superscript, such as ⁻¹². */
export const raised = (n: number) => String(n).replace(/[-0-9]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);

export type LogProjector = {
  x: (step: number) => number;
  /** The height of a value on the log scale; a value outside the plot is held at its edge. */
  y: (value: number) => number;
  /** SVG path data for values at steps 0, 1, 2 and on, ending where they leave the bottom of the plot. */
  line: (values: readonly number[]) => string;
};

/**
 * Values against the number of steps, with a log scale up the side, where a
 * value that falls by the same factor each step is a straight line. Powers
 * of ten are ruled in hairlines. What is drawn comes from the children.
 */
export function LogPlot({
  steps,
  high,
  low,
  every = 2,
  marks,
  label,
  children,
}: {
  /** The number of steps across. */
  steps: number;
  /** The powers of ten at the top and the bottom. */
  high: number;
  low: number;
  /** A power of ten is ruled and named at every this many. */
  every?: number;
  /** The steps named along the bottom. */
  marks: readonly number[];
  label: string;
  children: (p: LogProjector) => ReactNode;
}) {
  const x = (step: number) => LEFT + (step / steps) * (WIDTH - LEFT - RIGHT);
  const at = (power: number) => TOP + ((high - power) / (high - low)) * (HEIGHT - TOP - BOTTOM);
  const y = (value: number) => at(value <= 0 ? low : Math.max(low, Math.min(high, Math.log10(value))));
  const line = (values: readonly number[]) => {
    const gone = values.findIndex((v) => v <= 10 ** low);
    return values
      .slice(0, gone < 0 ? values.length : gone + 1)
      .map((v, k) => `${k === 0 ? "M" : "L"}${x(k).toFixed(1)},${y(v).toFixed(1)}`)
      .join(" ");
  };
  const powers = Array.from({ length: Math.floor((high - low) / every) + 1 }, (_, i) => high - i * every);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label} className="w-full max-w-[380px]">
      {powers.map((power) => (
        <g key={power}>
          <line
            x1={LEFT}
            x2={WIDTH - RIGHT}
            y1={at(power)}
            y2={at(power)}
            className="stroke-ink-faint"
            strokeOpacity={0.35}
          />
          <text x={LEFT - 6} y={at(power) + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {power === 0 ? "1" : `10${raised(power)}`}
          </text>
        </g>
      ))}
      {marks.map((step) => (
        <text
          key={step}
          x={x(step)}
          y={HEIGHT - 6}
          textAnchor={step === steps ? "end" : "middle"}
          className="fill-ink-faint font-mono text-mono-label"
        >
          {step}
        </text>
      ))}
      {children({ x, y, line })}
    </svg>
  );
}
