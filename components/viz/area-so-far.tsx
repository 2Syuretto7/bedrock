"use client";

import { useState } from "react";
import { ACCUMULATE_CASES, ACCUMULATE_NAMES, type AccumulateName, fixed } from "@/lib/viz/calculus";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

/**
 * The fundamental theorem, drawn: the signed area under f from the start
 * to x, A(x), on the left, and A itself as a curve on the right. Slide x
 * and the area grows as fast as f is tall: the slope of A at x is f(x).
 * Built for the lesson on the fundamental theorem of calculus.
 */
export function AreaSoFar() {
  const [name, setName] = useState<AccumulateName>("2t from 0");
  const [k, setK] = useState(12);
  const c = ACCUMULATE_CASES[name];
  const x = c.points[Math.min(k, c.points.length - 1)];
  const area = c.area(x) - c.area(c.start);
  const height = c.f(x) ?? 0;
  const slope = (c.area(x + 0.001) - c.area(x)) / 0.001;
  const [lo, hi] = x < c.start ? [x, c.start] : [c.start, x];
  const steps = 80;
  const ts = Array.from({ length: steps + 1 }, (_, i) => lo + ((hi - lo) * i) / steps);

  const choose = (next: AccumulateName) => {
    setName(next);
    setK(Math.min(k, ACCUMULATE_CASES[next].points.length - 1));
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={ACCUMULATE_NAMES} value={name} onChange={choose} />
      <Slider
        label="Up to"
        value={k}
        min={0}
        max={c.points.length - 1}
        onChange={setK}
        display={`x = ${fixed(x, 2)}`}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name.split(" from ")[0]}, with the area under it from ${c.start} to ${fixed(x, 2)} shaded: ${fixed(area, 4)}, counting area below the axis as negative.`}
        >
          {(p) => (
            <>
              {hi > lo ? (
                <path
                  d={`M${p.x(lo)} ${p.y(0)} ${ts.map((t) => `L${p.x(t).toFixed(2)} ${p.y(c.f(t) ?? 0).toFixed(2)}`).join(" ")} L${p.x(hi)} ${p.y(0)} Z`}
                  className="fill-active-fill"
                  opacity={0.8}
                />
              ) : null}
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              <line x1={p.x(x)} x2={p.x(x)} y1={p.y(0)} y2={p.y(height)} className="stroke-ink" strokeWidth={1.5} />
            </>
          )}
        </Plane>
        <Plane
          view={c.areaView}
          label={`The curve y = A(x), the area so far, with the point at x = ${fixed(x, 2)}, where A is ${fixed(area, 4)}, and its tangent, dashed, with slope ${fixed(height, 4)}.`}
        >
          {(p) => (
            <>
              <path
                d={p.path((t) => (c.f(t) === null ? null : c.area(t) - c.area(c.start)))}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={2}
              />
              <path
                d={p.path((t) => area + height * (t - x))}
                fill="none"
                className="stroke-ink"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <circle cx={p.x(x)} cy={p.y(area)} r={4} className="fill-ink" />
            </>
          )}
        </Plane>
      </div>
      <Readout className="flex min-w-0 flex-wrap gap-x-6 gap-y-2">
        <Reading code label="A(x)">
          {fixed(area, 6)}
        </Reading>
        <Reading code label="f(x)">
          {fixed(height, 6)}
        </Reading>
        <Reading code label="slope of A">
          {fixed(slope, 4)}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        On the left the shaded area runs from {c.start} to {fixed(x, 2)}
        {x < c.start ? ", leftwards, so it counts with the opposite sign" : ""}; on the right is A(x), the area so far,
        which is {c.areaText.replace("A(x) = ", "")}. A&rsquo;s slope at {fixed(x, 2)} is {fixed(slope, 4)}, the height
        of f there, {fixed(height, 4)}: pushing x on by a little adds a strip about f(x) tall.
      </p>
    </div>
  );
}
