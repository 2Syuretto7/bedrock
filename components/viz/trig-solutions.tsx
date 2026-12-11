"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 320;
const HEIGHT = 200;
const PAD = 24;

const FUNCTIONS = ["sin", "cos", "tan"] as const;
type Fn = (typeof FUNCTIONS)[number];
const RULES: Record<Fn, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
/** How far up and down the view reaches for each curve, and the largest k its slider offers, in tenths. */
const Y_MAX: Record<Fn, number> = { sin: 1.25, cos: 1.25, tan: 4 };
const K_MAX: Record<Fn, number> = { sin: 10, cos: 10, tan: 30 };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** A number to one decimal place, with a trailing zero dropped and a true minus sign. */
const one = (x: number) => {
  const near = Math.round(x * 10) / 10;
  return String(Object.is(near, -0) ? 0 : near).replace("-", "−");
};

/** Every x from 0° up to but not including 360° with f(x) = k, from the calculator's angle and the curve's symmetry. */
export function solutions(fn: Fn, k: number): { principal: number; other: string; all: number[] } {
  const round = (x: number) => Math.round(x * 1e9) / 1e9;
  const into = (x: number) => round(((x % 360) + 360) % 360);
  let principal: number;
  let candidates: number[];
  let other: string;
  if (fn === "sin") {
    principal = deg(Math.asin(k));
    candidates = [principal, 180 - principal];
    other = "180° minus it, as sin(180° − x) = sin x";
  } else if (fn === "cos") {
    principal = deg(Math.acos(k));
    candidates = [principal, 360 - principal];
    other = "360° minus it, as cos(−x) = cos x";
  } else {
    principal = deg(Math.atan(k));
    candidates = [principal, principal + 180];
    other = "180° more, as tangent repeats every 180°";
  }
  const all = [...new Set(candidates.map(into))].sort((p, q) => p - q);
  return { principal, other, all };
}

/**
 * The curve y = sin x, cos x or tan x from 0° to 360°, and the line y = k.
 * A choice sets the curve and a slider k; every place the line meets the
 * curve is marked and listed, beside the one angle a calculator gives and
 * the symmetry that finds the rest. Built for the lesson on trigonometric
 * identities and equations.
 */
export function TrigSolutions() {
  const [fn, setFn] = useState<Fn>("sin");
  const [tenths, setTenths] = useState(5);
  const k = tenths / 10;
  const top = Y_MAX[fn];
  const x = (d: number) => PAD + (d / 360) * (WIDTH - 2 * PAD);
  const y = (v: number) => HEIGHT / 2 - (v / top) * (HEIGHT / 2 - 12);

  let path = "";
  let pen = false;
  for (let i = 0; i <= 720; i++) {
    const d = i / 2;
    const v = RULES[fn](rad(d));
    if (!Number.isFinite(v) || Math.abs(v) > top) {
      pen = false;
      continue;
    }
    path += `${pen ? "L" : "M"}${x(d).toFixed(2)},${y(v).toFixed(2)} `;
    pen = true;
  }

  const { principal, other, all } = solutions(fn, k);
  const choose = (next: Fn) => {
    setFn(next);
    setTenths((t) => Math.max(-K_MAX[next], Math.min(K_MAX[next], t)));
  };
  const listed = all.map((d) => `${one(d)}°`).join(", ");

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Equation" options={FUNCTIONS} value={fn} onChange={choose} render={(f) => `${f} x = k`} />
        <Slider label="k" value={tenths} min={-K_MAX[fn]} max={K_MAX[fn]} onChange={setTenths} display={one(k)} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The graph of y = ${fn} x from 0° to 360°, and the line y = ${one(k)}, meeting it at ${listed}.`}
          className="w-full max-w-[320px]"
        >
          <line x1={x(0)} y1={y(0)} x2={x(360)} y2={y(0)} className="stroke-ink-faint" strokeWidth={1} />
          {[90, 180, 270, 360].map((d) => (
            <text
              key={d}
              x={x(d)}
              y={HEIGHT - 4}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {`${d}°`}
            </text>
          ))}
          <path d={path} className="fill-none stroke-ink-secondary" strokeWidth={1.5} />
          <line
            x1={x(0)}
            y1={y(k)}
            x2={x(360)}
            y2={y(k)}
            className="stroke-link"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          {all.map((d) => (
            <g key={d}>
              <line
                x1={x(d)}
                y1={y(k)}
                x2={x(d)}
                y2={y(0)}
                className="stroke-ink-faint"
                strokeWidth={1}
                strokeDasharray="2 3"
              />
              <circle cx={x(d)} cy={y(k)} r={4} className="fill-canvas stroke-ink" strokeWidth={2} />
            </g>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Calculator">{`${fn}⁻¹(${one(k)}) = ${one(principal)}°`}</Reading>
          <Reading label="The other">{other}</Reading>
          <Reading label="From 0° to 360°">{listed}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {all.length === 1
          ? `The line y = ${one(k)} only touches the curve, at its ${k > 0 ? "highest" : "lowest"} point, so there is one solution from 0° to 360°: ${listed}.`
          : `The line y = ${one(k)} meets the curve ${all.length} times from 0° up to 360°, at ${listed}. Each lies a whole turn${fn === "tan" ? ", or half a turn," : ""} from more solutions outside this range.`}
      </p>
    </div>
  );
}
