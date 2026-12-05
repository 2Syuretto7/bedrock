"use client";

import { useState } from "react";
import { num } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BASES = [2, 3, 4] as const;
type Base = (typeof BASES)[number];
const VIEW = { xMin: -3, xMax: 8, yMin: -3, yMax: 8 };
/** The largest index shown for each base, so the point stays in view. */
const TOP: Record<Base, number> = { 2: 3, 3: 1.5, 4: 1.5 };

/** A number to at most two decimal places, with a true minus sign. */
const short = (x: number) => num(Number(x.toFixed(3)));

/** An index as a fraction where it is one: 1/2, −3/2. */
function indexText(a: number): string {
  if (Number.isInteger(a)) return num(a);
  const twice = a * 2;
  return `${twice < 0 ? "−" : ""}${Math.abs(twice)}/2`;
}

/**
 * The graph of y = bˣ and its mirror image in the line y = x, which is the
 * graph of y = log_b x. A slider moves a point along the first; its mirror
 * point on the second has the coordinates the other way round, so the
 * logarithm of a value is the index that gave it. Built for the lesson on
 * logarithms.
 */
export function LogMirror() {
  const [base, setBase] = useState<Base>(2);
  const [a, setA] = useState(2);
  const top = TOP[base];
  const index = Math.min(a, top);
  const value = base ** index;
  const exp = (x: number) => base ** x;
  const log = (x: number) => (x > 0 ? Math.log(x) / Math.log(base) : null);

  const pick = (b: Base) => {
    setBase(b);
    if (a > TOP[b]) setA(TOP[b]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice code label="b =" options={BASES} value={base} onChange={pick} />
        <Slider label="Index" value={index} min={-2} max={top} step={0.5} display={indexText(index)} onChange={setA} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`The graph of y = ${base}^x, its mirror image y = log base ${base} of x, and the line y = x between them. The point (${indexText(index)}, ${short(value)}) on the first is mirrored at (${short(value)}, ${indexText(index)}) on the second.`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(VIEW.xMin)}
                y1={p.y(VIEW.yMin)}
                x2={p.x(VIEW.xMax)}
                y2={p.y(VIEW.yMax)}
                className="stroke-ink-faint"
                strokeWidth={1.5}
                strokeDasharray="1 4"
              />
              <path
                d={p.path(exp)}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <path d={p.path(log)} fill="none" className="stroke-link" strokeWidth={2} />
              <line
                x1={p.x(index)}
                y1={p.y(value)}
                x2={p.x(value)}
                y2={p.y(index)}
                className="stroke-ink-faint"
                strokeWidth={1}
              />
              <rect x={p.x(index) - 4} y={p.y(value) - 4} width={8} height={8} className="fill-ink-secondary" />
              <rect x={p.x(value) - 5} y={p.y(index) - 5} width={10} height={10} className="fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Power">{`${base}^${Number.isInteger(index) ? indexText(index) : `(${indexText(index)})`} = ${short(value)}`}</Reading>
          <Reading label="Logarithm">{`log_${base}(${short(value)}) = ${indexText(index)}`}</Reading>
          <Reading label="Dashed">{`y = ${base}^x`}</Reading>
          <Reading label="Solid">{`y = log_${base}(x)`}</Reading>
          <Reading label="Dotted">y = x, the mirror</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`${base} to the power ${indexText(index)} is ${short(value)}, so the logarithm of ${short(value)} to base ${base} is ${indexText(index)}: the point (${indexText(index)}, ${short(value)}) on the dashed curve and the point (${short(value)}, ${indexText(index)}) on the solid one are mirror images in the dotted line y = x. The solid curve lives only to the right of the y-axis, as only positive numbers have a logarithm${index < 0 ? ", and it is below the x-axis for numbers less than 1" : ""}.`}
      </p>
    </div>
  );
}
