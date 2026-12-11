"use client";

import { useState } from "react";
import {
  AREA_CASES,
  AREA_COUNTS,
  AREA_NAMES,
  AREA_RULES,
  type AreaName,
  areaPoints,
  type AreaRule,
  areaSum,
  fixed,
} from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

/**
 * The area under a curve as a sum of rectangles: pick the curve, where
 * each rectangle takes its height, and how many there are, and see the
 * sum close in on the integral. Rectangles below the axis count as
 * negative, and the readout gives the sum, the integral and the error in
 * numbers. Built for the lesson on the definite integral.
 */
export function RiemannSums() {
  const [name, setName] = useState<AreaName>("x²");
  const [rule, setRule] = useState<AreaRule>("Left");
  const [n, setN] = useState<number>(4);
  const c = AREA_CASES[name];
  const width = (c.b - c.a) / n;
  const points = areaPoints(name, rule, n);
  const sum = areaSum(name, rule, n);
  const error = sum - c.exact;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={AREA_NAMES} value={name} onChange={setName} />
      <Choice label="Height from" options={AREA_RULES} value={rule} onChange={setRule} />
      <Choice code label="Rectangles" options={AREA_COUNTS} value={n} onChange={setN} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name} from ${fixed(c.a, 2)} to ${fixed(c.b, 2)}, with ${n} rectangles, each taking its height from the curve at its ${rule.toLowerCase()} point.`}
        >
          {(p) => (
            <>
              {points.map((x, k) => {
                const left = c.a + k * width;
                const h = c.f(x);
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
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              {points.map((x, k) => (
                <circle key={k} cx={p.x(x)} cy={p.y(c.f(x))} r={n > 16 ? 1.5 : 3} className="fill-ink" />
              ))}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="width">
            {fixed(width, 6)}
          </Reading>
          <Reading code label="sum of rectangles">
            {fixed(sum, 6)}
          </Reading>
          <Reading code label="integral">
            {`${c.exactText} = ${fixed(c.exact, 6)}`}
          </Reading>
          <Reading code label="error">
            {fixed(error, 6)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        Each rectangle is {fixed(width, 4)} wide and as tall as the curve at its{" "}
        {rule === "Midpoint" ? "middle" : `${rule.toLowerCase()} edge`}, marked with a dot; shaded rectangles stand
        above the axis and count as positive, plain ones below it count as negative. With {n} rectangles the sum is off
        by {fixed(Math.abs(error), 6)}. {c.story}
      </p>
    </div>
  );
}
