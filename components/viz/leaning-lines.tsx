"use client";

import { useState } from "react";
import { LEAN_NAMES, leanView, show, type Lean } from "@/lib/viz/numerical";
import { Choice, Readout, Reading, Slider } from "./controls";

const SIZE = 260;
const PAD = 18;
const [LOW, HIGH] = [-0.5, 2.5];

/**
 * Two lines that cross at (1, 1), the picture of two equations, and an
 * error in the right side of the second. The same small error moves the
 * crossing a little when the lines cross steeply and a long way when they
 * are nearly parallel, as the condition number says. Built for the lesson
 * on conditioning.
 */
export function LeaningLines() {
  const [name, setName] = useState<Lean>("Closer");
  const [e, setE] = useState(0.05);
  const at = leanView(name, e);
  const p = (v: number) => PAD + ((v - LOW) / (HIGH - LOW)) * (SIZE - 2 * PAD);
  const [px, py] = [p, (v: number) => SIZE - p(v)];
  // Each line across the picture: y from x.
  const first = (x: number) => 2 - x;
  const second = (x: number, off: number) => (2 + at.d + off - x) / (1 + at.d);
  const path = (f: (x: number) => number) => `M${px(LOW)},${py(f(LOW))} L${px(HIGH)},${py(f(HIGH))}`;
  const grew = at.into === 0 ? 0 : at.out / at.into;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Lines" options={LEAN_NAMES} value={name} onChange={setName} />
      <Slider
        label="Error in the second right side"
        value={e}
        min={-0.1}
        max={0.1}
        step={0.01}
        onChange={setE}
        display={show(e)}
      />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Two lines that should cross at 1, 1. With an error of ${show(e)} they cross at ${show(at.x)}, ${show(at.y)}.`}
          className="w-full max-w-[280px]"
        >
          <defs>
            <clipPath id="leaning-lines">
              <rect x={PAD} y={PAD} width={SIZE - 2 * PAD} height={SIZE - 2 * PAD} />
            </clipPath>
          </defs>
          {[0, 1, 2].map((v) => (
            <g key={v}>
              <line x1={px(v)} x2={px(v)} y1={PAD} y2={SIZE - PAD} className="stroke-hairline" />
              <line x1={PAD} x2={SIZE - PAD} y1={py(v)} y2={py(v)} className="stroke-hairline" />
              <text x={px(v)} y={SIZE - 4} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
                {v}
              </text>
              <text x={PAD - 6} y={py(v) + 4} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
                {v}
              </text>
            </g>
          ))}
          <g clipPath="url(#leaning-lines)" fill="none" strokeWidth={2}>
            <path d={path(first)} className="stroke-ink-secondary" />
            <path
              d={path((x) => second(x, 0))}
              className="stroke-ink-secondary"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <path d={path((x) => second(x, e))} className="stroke-link" />
          </g>
          <circle cx={px(1)} cy={py(1)} r={4} className="fill-canvas stroke-ink" strokeWidth={1.5} />
          <circle cx={px(at.x)} cy={py(at.y)} r={4} className="fill-ink" />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Crossing">{`(${show(at.x)}, ${show(at.y)})`}</Reading>
          <Reading code label="κ(A)">
            {show(at.kappa, 1)}
          </Reading>
          <Reading label="Relative error in">{show(at.into, 4)}</Reading>
          <Reading label="Relative error out">{show(at.out, 4)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.into === 0
          ? "With no error the lines cross at (1, 1)."
          : `The error comes out ${show(grew, 1)} times as large as it went in. κ = ${show(at.kappa, 1)} is the most it could be.`}{" "}
        The dashed line is the second equation without the error, the ring the true answer, and the dot where the lines
        cross now.
      </p>
    </div>
  );
}
