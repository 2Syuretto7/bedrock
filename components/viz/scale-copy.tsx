"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const WIDTH = 300;
const HEIGHT = 200;
const UNIT = 14;

/** The triangle being copied: corners A, B and C in units, with its base along the bottom. */
const A = [0, 0] as const;
const B = [4, 0] as const;
const C = [1, 3] as const;
const side = (p: readonly number[], q: readonly number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const SIDES = [side(A, B), side(B, C), side(C, A)];
const AREA = 6;

/** A number to two decimal places, with any trailing zeros dropped. */
const two = (x: number) => String(Math.round(x * 100) / 100);

/**
 * A triangle and a scaled copy of it. The slider sets the scale factor k:
 * every side of the copy is k times the matching side, each ratio reads k,
 * and the area reads k² times the original's, so doubling the sides makes
 * four times the area. Built for the lesson on congruence and similarity.
 */
export function ScaleCopy() {
  const [quarters, setQuarters] = useState(8);
  const k = quarters / 4;
  const scaled = SIDES.map((s) => s * k);
  // The original stands at the left and the copy to its right, both on one base line.
  const base = HEIGHT - 20;
  const left = 16;
  const gap = 44;
  const at = (p: readonly number[], x0: number, s: number) => [x0 + p[0] * UNIT * s, base - p[1] * UNIT * s] as const;
  const points = (x0: number, s: number) =>
    [A, B, C]
      .map((p) => at(p, x0, s))
      .map(([x, y]) => `${x},${y}`)
      .join(" ");
  const copyLeft = left + 4 * UNIT + gap;
  const label = (p: readonly number[], x0: number, s: number, name: string, dx: number, dy: number) => {
    const [x, y] = at(p, x0, s);
    return (
      <text x={x + dx} y={y + dy} textAnchor="middle" className="fill-ink font-mono text-mono-label">
        {name}
      </text>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <Slider label="Scale factor k" value={quarters} min={2} max={12} onChange={setQuarters} display={two(k)} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`A triangle with sides ${SIDES.map(two).join(", ")} and area ${AREA}, and its copy scaled by ${two(k)}, with sides ${scaled.map(two).join(", ")} and area ${two(AREA * k * k)}.`}
          className="w-full max-w-[300px]"
        >
          <polygon points={points(left, 1)} className="fill-none stroke-ink-secondary" strokeWidth={1.5} />
          <polygon points={points(copyLeft, k)} className="fill-active-fill stroke-ink" strokeWidth={2} />
          {label(A, left, 1, "A", -6, 12)}
          {label(B, left, 1, "B", 6, 12)}
          {label(C, left, 1, "C", 0, -6)}
          {label(A, copyLeft, k, "A′", -8, 12)}
          {label(B, copyLeft, k, "B′", 8, 12)}
          {label(C, copyLeft, k, "C′", 0, -6)}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="A′B′ ÷ AB">{`${two(scaled[0])} ÷ ${two(SIDES[0])} = ${two(k)}`}</Reading>
          <Reading label="B′C′ ÷ BC">{`${two(scaled[1])} ÷ ${two(SIDES[1])} = ${two(k)}`}</Reading>
          <Reading label="C′A′ ÷ CA">{`${two(scaled[2])} ÷ ${two(SIDES[2])} = ${two(k)}`}</Reading>
          <Reading label="Areas">{`${two(AREA * k * k)} ÷ ${AREA} = ${two(k * k)}, which is k²`}</Reading>
          <Reading label="A cube's volume">{`would grow ${two(k ** 3)} times, k³`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {k === 1
          ? "With k = 1 the shaded copy is the outlined triangle again, the same size and shape: congruent."
          : `The outlined triangle ABC is the original and the shaded one A′B′C′ its copy, ${k > 1 ? "enlarged" : "shrunk"} by a scale factor of ${two(k)}. Its angles are the same, and every side is ${two(k)} times the matching side, so all three ratios are ${two(k)}. Its area is ${two(k * k)} times as large, the square of the scale factor, as both its base and its height were scaled.`}
      </p>
    </div>
  );
}
