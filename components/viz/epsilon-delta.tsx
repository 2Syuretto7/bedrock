"use client";

import { useState } from "react";
import { EPSILONS, fixed, LIMIT_CASES, LIMIT_NAMES, type LimitName } from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

/**
 * The ε–δ definition of a limit, drawn: a band of half-width ε round the
 * limit L, and the widest window of half-width δ round a inside which the
 * graph, a itself left out, stays in the band. Shrink ε and δ shrinks with
 * it; for |x| / x no band narrow enough has a window at all. Built for the
 * lesson on the ε–δ definition and continuity.
 */
export function EpsilonDelta() {
  const [name, setName] = useState<LimitName>("x² as x → 2");
  const [eps, setEps] = useState<number>(0.5);
  const c = LIMIT_CASES[name];
  const centre = c.limit ?? 0;
  const view = { xMin: c.a - 2, xMax: c.a + 2, yMin: Math.floor(centre) - 2, yMax: Math.floor(centre) + 2 };
  const delta = c.delta(eps);
  const value = c.f(c.a);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Limit" options={LIMIT_NAMES} value={name} onChange={setName} />
      <Choice code label="ε" options={EPSILONS} value={eps as (typeof EPSILONS)[number]} onChange={setEps} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={view}
          label={`The graph of ${name.split(" as ")[0]} near x = ${c.a}. ${
            c.limit === null
              ? "There is no limit, so no band is drawn."
              : `The band from ${fixed(c.limit - eps)} to ${fixed(c.limit + eps)} is shaded${
                  delta === null
                    ? "."
                    : `, and the window from ${fixed(c.a - delta)} to ${fixed(c.a + delta)} is marked by dashed lines.`
                }`
          }`}
        >
          {(p) => (
            <>
              {c.limit !== null ? (
                <rect
                  x={p.x(view.xMin)}
                  width={p.x(view.xMax) - p.x(view.xMin)}
                  y={p.y(c.limit + eps)}
                  height={p.y(c.limit - eps) - p.y(c.limit + eps)}
                  className="fill-active-fill"
                  opacity={0.6}
                />
              ) : null}
              {delta !== null
                ? [c.a - delta, c.a + delta].map((x) => (
                    <line
                      key={x}
                      x1={p.x(x)}
                      x2={p.x(x)}
                      y1={p.y(view.yMax)}
                      y2={p.y(view.yMin)}
                      className="stroke-ink-secondary"
                      strokeDasharray="4 4"
                    />
                  ))
                : null}
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              {value === null && c.limit !== null ? (
                <circle cx={p.x(c.a)} cy={p.y(c.limit)} r={4} className="fill-canvas stroke-link" strokeWidth={2} />
              ) : null}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Limit">{c.limit === null ? "none" : `L = ${c.limit}`}</Reading>
          <Reading label="Band">
            {c.limit === null ? "none" : `${fixed(c.limit - eps)} < f(x) < ${fixed(c.limit + eps)}`}
          </Reading>
          <Reading code label="Largest δ">
            {delta === null ? "none works" : fixed(delta, 4)}
          </Reading>
          <Reading code label={`f(${c.a})`}>
            {value === null ? "not defined" : fixed(value)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {c.why(eps)}
      </p>
    </div>
  );
}
