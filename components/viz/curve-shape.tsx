"use client";

import { useState } from "react";
import { bendWord, fixed, SHAPE_CASES, SHAPE_NAMES, type ShapeName, shapePoints, slopeWord } from "@/lib/viz/calculus";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

/**
 * The shape of a graph from its first two derivatives: slide a point
 * along the curve and read the sign of f′, rising or falling, and of f″,
 * bending up or down, with the tangent drawn there. Critical points are
 * marked with dots and named, and points of inflection with rings. x³
 * shows a critical point that is neither a maximum nor a minimum. Built
 * for the lesson on extrema and the shape of a graph.
 */
export function CurveShape() {
  const [name, setName] = useState<ShapeName>("x³ − 3x");
  const [k, setK] = useState(4);
  const c = SHAPE_CASES[name];
  const points = shapePoints(name);
  const x = points[Math.min(k, points.length - 1)];
  const [fx, d1, d2] = [c.f(x), c.df(x), c.ddf(x)];

  const choose = (next: ShapeName) => {
    setName(next);
    setK(Math.min(k, shapePoints(next).length - 1));
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Curve" options={SHAPE_NAMES} value={name} onChange={choose} />
      <Slider label="Point" value={k} min={0} max={points.length - 1} onChange={setK} display={`x = ${fixed(x, 2)}`} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name}, with the tangent at x = ${fixed(x, 2)}, where it is ${slopeWord(d1)} and ${bendWord(d2)}. Critical points: ${c.critical.map((p) => `x = ${fixed(p.x, 3)}, ${p.kind === "neither" ? "neither a maximum nor a minimum" : `a local ${p.kind}`}`).join("; ")}. Points of inflection: x = ${c.inflections.map((p) => fixed(p, 3)).join(", ")}.`}
        >
          {(p) => (
            <>
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              <path
                d={p.path((t) => fx + d1 * (t - x))}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              {c.critical.map((point) => (
                <circle
                  key={`c${point.x}`}
                  cx={p.x(point.x)}
                  cy={p.y(c.f(point.x))}
                  r={4}
                  className="fill-ink-secondary"
                />
              ))}
              {c.inflections.map((point) => (
                <circle
                  key={`i${point}`}
                  cx={p.x(point)}
                  cy={p.y(c.f(point))}
                  r={5}
                  className="fill-canvas stroke-ink-secondary"
                  strokeWidth={2}
                />
              ))}
              <circle cx={p.x(x)} cy={p.y(fx)} r={4} className="fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="f(x)">
            {fixed(fx, 4)}
          </Reading>
          <Reading code label="f′(x)">{`${fixed(d1, 4)}, ${slopeWord(d1)}`}</Reading>
          <Reading code label="f″(x)">{`${fixed(d2, 4)}, ${bendWord(d2)}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        At x = {fixed(x, 2)} the dashed tangent has slope {fixed(d1, 4)}, so the curve is {slopeWord(d1)}, and f″ is{" "}
        {fixed(d2, 4)}, so it is {bendWord(d2)} there. The dots are the critical points, where f′ is 0:{" "}
        {c.critical
          .map(
            (p) =>
              `${fixed(p.x, 3)}, ${p.kind === "neither" ? "neither a maximum nor a minimum, since f′ keeps its sign either side" : `a local ${p.kind}`}`,
          )
          .join("; ")}
        . The rings are the points of inflection, where the bending changes:{" "}
        {c.inflections.map((p) => fixed(p, 3)).join(", ")}.
      </p>
    </div>
  );
}
