"use client";

import { useState } from "react";
import { chordSlope, fixed, MEAN_CASES, MEAN_NAMES, type MeanName, meanPoints } from "@/lib/viz/calculus";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const STEPS = 40;

/**
 * The mean value theorem, drawn: the chord across [a, b], and a tangent
 * that slides along the curve. Somewhere inside the interval the tangent
 * runs parallel to the chord, where f′(c) is the chord's slope; the points
 * where it does are marked. With a corner inside, as for |x|, there may be
 * none. Built for the lesson on the mean value theorem.
 */
export function MeanValue() {
  const [name, setName] = useState<MeanName>("x² on [0, 2]");
  const [k, setK] = useState(10);
  const c = MEAN_CASES[name];
  const m = chordSlope(name);
  const points = meanPoints(name);
  const x = c.a + ((c.b - c.a) * k) / STEPS;
  const slope = c.df(x);
  const fx = c.f(x);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Curve" options={MEAN_NAMES} value={name} onChange={setName} />
      <Slider label="Point" value={k} min={1} max={STEPS - 1} onChange={setK} display={`x = ${fixed(x, 3)}`} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name.split(" on ")[0]} from ${c.a} to ${c.b}, the chord joining its ends with slope ${fixed(m, 4)}, dashed, and the tangent at x = ${fixed(x)}${slope === null ? ", where there is none" : ` with slope ${fixed(slope, 4)}`}.${points.length ? ` The tangent is parallel to the chord at x = ${points.map((p) => fixed(p, 4)).join(" and ")}, marked with rings.` : " Nowhere inside is the tangent parallel to the chord."}`}
        >
          {(p) => (
            <>
              <path
                d={p.path((t) => (t < c.a || t > c.b ? null : c.f(t)))}
                fill="none"
                className="stroke-link"
                strokeWidth={2}
              />
              <line
                x1={p.x(c.a)}
                y1={p.y(c.f(c.a))}
                x2={p.x(c.b)}
                y2={p.y(c.f(c.b))}
                className="stroke-ink-secondary"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              {slope !== null ? (
                <path d={p.path((t) => fx + slope * (t - x))} fill="none" className="stroke-ink" strokeWidth={1.5} />
              ) : null}
              {points.map((point) => (
                <circle
                  key={point}
                  cx={p.x(point)}
                  cy={p.y(c.f(point))}
                  r={5}
                  className="fill-canvas stroke-ink"
                  strokeWidth={2}
                />
              ))}
              <circle cx={p.x(x)} cy={p.y(fx)} r={4} className="fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Chord slope">{fixed(m, 6)}</Reading>
          <Reading label="Tangent slope">{slope === null ? "none" : fixed(slope, 6)}</Reading>
          <Reading label="Parallel at">{points.length ? points.map((p) => fixed(p, 4)).join(", ") : "nowhere"}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The dashed chord rises {fixed(c.f(c.b) - c.f(c.a), 4)} over {c.b - c.a}, a slope of {fixed(m, 4)}. The solid
        tangent at x = {fixed(x)}{" "}
        {slope === null
          ? "does not exist: the curve has a corner there."
          : Math.abs(slope - m) < 1e-9
            ? "is parallel to it."
            : `is ${slope > m ? "steeper" : "less steep"} than the chord, by ${fixed(Math.abs(slope - m), 4)}.`}{" "}
        {c.story}
      </p>
    </div>
  );
}
