"use client";

import { useState } from "react";
import { fixed, TAYLOR_CASES, TAYLOR_DEGREES, TAYLOR_NAMES, type TaylorName, taylorAt } from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

/**
 * A function and its Taylor polynomial about 0, of the degree chosen: the
 * polynomial hugs the curve near 0, and further out the more terms it
 * has, wherever the series converges. The readout gives both values and
 * the error at a point. Built for the lesson on Taylor polynomials.
 */
export function TaylorPlot() {
  const [name, setName] = useState<TaylorName>("eˣ");
  const [n, setN] = useState<number>(2);
  const [x, setX] = useState<number>(1);
  const c = TAYLOR_CASES[name];
  const value = c.f(x);
  const poly = taylorAt(name, n, x);

  const choose = (next: TaylorName) => {
    setName(next);
    if (!TAYLOR_CASES[next].points.includes(x)) setX(TAYLOR_CASES[next].points[1]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={TAYLOR_NAMES} value={name} onChange={choose} />
      <Choice
        label="Degree"
        options={[...TAYLOR_DEGREES]}
        value={n as (typeof TAYLOR_DEGREES)[number]}
        onChange={setN}
      />
      <Choice code label="x" options={c.points} value={x} onChange={setX} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name}, solid, and its Taylor polynomial of degree ${n} about 0, dashed, with both marked at x = ${x}.`}
        >
          {(p) => (
            <>
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              <path
                d={p.path((t) => taylorAt(name, n, t))}
                fill="none"
                className="stroke-ink"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              {value !== null ? <circle cx={p.x(x)} cy={p.y(value)} r={4} className="fill-ink" /> : null}
              <circle cx={p.x(x)} cy={p.y(poly)} r={4} className="fill-canvas stroke-ink" strokeWidth={2} />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label={`${name} at ${x}`}>
            {value === null ? "not defined" : fixed(value, 6)}
          </Reading>
          <Reading code label={`P${n}(${x})`}>
            {fixed(poly, 6)}
          </Reading>
          <Reading label="Error">{value === null ? "–" : fixed(Math.abs(value - poly), 6)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The solid curve is {name} and the dashed one its Taylor polynomial of degree {n} about 0; at x = {x} the dot is
        the function and the ring the polynomial,{" "}
        {value === null ? "where the function is not defined" : `${fixed(Math.abs(value - poly), 6)} apart`}. {c.story}
      </p>
    </div>
  );
}
