"use client";

import { useState } from "react";
import {
  AREA_COUNTS,
  fixed,
  midpointSum,
  SUBSTITUTION_CASES,
  SUBSTITUTION_NAMES,
  type SubstitutionName,
} from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { type Projector, Plane } from "./plane";

function Bars({ p, f, a, b, n }: { p: Projector; f: (x: number) => number; a: number; b: number; n: number }) {
  const width = (b - a) / n;
  return (
    <>
      {Array.from({ length: n }, (_, k) => {
        const left = a + k * width;
        const h = f(left + width / 2);
        return (
          <rect
            key={k}
            x={p.x(left)}
            y={p.y(Math.max(h, 0))}
            width={Math.max(p.x(left + width) - p.x(left), 0)}
            height={Math.abs(p.y(0) - p.y(h))}
            className={`${h >= 0 ? "fill-active-fill" : "fill-raised"} stroke-ink-faint`}
            strokeWidth={1}
          />
        );
      })}
      <path d={p.path((x) => (x < a || x > b ? null : f(x)))} fill="none" className="stroke-link" strokeWidth={2} />
    </>
  );
}

/**
 * Substitution, drawn: one integral as an area under a curve in x, and
 * again in u after the substitution, with its new limits. The two areas
 * look nothing alike, yet their midpoint sums close in on the same
 * number. Built for the lesson on techniques of integration.
 */
export function SubstitutionAreas() {
  const [name, setName] = useState<SubstitutionName>("2x cos(x²) on [0, 1.5]");
  const [n, setN] = useState<number>(4);
  const c = SUBSTITUTION_CASES[name];
  const inX = midpointSum(c.fx, c.a, c.b, n);
  const inU = midpointSum(c.fu, c.ua, c.ub, n);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Integral" options={SUBSTITUTION_NAMES} value={name} onChange={setName} />
      <Choice label="Rectangles" options={AREA_COUNTS} value={n} onChange={setN} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The area under ${name}, with ${n} midpoint rectangles, adding up to ${fixed(inX, 6)}.`}
        >
          {(p) => <Bars p={p} f={c.fx} a={c.a} b={c.b} n={n} />}
        </Plane>
        <Plane
          view={c.uView}
          label={`The area under ${c.inU}, with ${n} midpoint rectangles, adding up to ${fixed(inU, 6)}.`}
        >
          {(p) => <Bars p={p} f={c.fu} a={c.ua} b={c.ub} n={n} />}
        </Plane>
      </div>
      <Readout className="flex min-w-0 flex-wrap gap-x-6 gap-y-2">
        <Reading code label="In x">
          {fixed(inX, 6)}
        </Reading>
        <Reading code label="In u">
          {fixed(inU, 6)}
        </Reading>
        <Reading label="Integral">{`${c.exactText} = ${fixed(c.exact, 6)}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        With {c.uText}, the integral of {name} becomes the integral of {c.inU}. On the left are {n} rectangles in x, on
        the right {n} in u; shaded ones stand above the axis. The two shapes differ, but both sums close in on{" "}
        {c.exactText} = {fixed(c.exact, 6)}: they are off by {fixed(Math.abs(inX - c.exact), 6)} and{" "}
        {fixed(Math.abs(inU - c.exact), 6)}.
      </p>
    </div>
  );
}
