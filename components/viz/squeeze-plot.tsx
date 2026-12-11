"use client";

import { useState } from "react";
import { fixed, SQUEEZE_CASES, SQUEEZE_NAMES, SQUEEZE_POINTS, type SqueezeName } from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

/**
 * The squeeze theorem, drawn: a curve held between two others that meet
 * at 0. Pick the curve and a point x nearer and nearer 0, and read the two
 * bounds and the curve between them there; the bounds close in on one
 * number, and the curve with them. Built for the lesson on limits.
 */
export function SqueezePlot() {
  const [name, setName] = useState<SqueezeName>("x² sin(1/x)");
  const [x, setX] = useState<number>(0.5);
  const c = SQUEEZE_CASES[name];
  const value = c.f(x) ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Curve" options={SQUEEZE_NAMES} value={name} onChange={setName} />
      <Choice
        code
        label="x"
        options={[...SQUEEZE_POINTS]}
        value={x as (typeof SQUEEZE_POINTS)[number]}
        onChange={setX}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name}, solid, between y = ${c.lowerText} and y = ${c.upperText}, dashed, near x = 0, with the point at x = ${x} marked.`}
        >
          {(p) => (
            <>
              <path
                d={p.path(c.lower)}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <path
                d={p.path(c.upper)}
                fill="none"
                className="stroke-ink-secondary"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={1.5} />
              <line x1={p.x(x)} x2={p.x(x)} y1={p.y(c.lower(x))} y2={p.y(c.upper(x))} className="stroke-ink" />
              <circle cx={p.x(x)} cy={p.y(value)} r={4} className="fill-ink" />
              <circle cx={p.x(0)} cy={p.y(c.limit)} r={4} className="fill-canvas stroke-ink" strokeWidth={2} />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Lower">{`${c.lowerText} = ${fixed(c.lower(x), 6)}`}</Reading>
          <Reading label="Curve">{fixed(value, 6)}</Reading>
          <Reading label="Upper">{`${c.upperText} = ${fixed(c.upper(x), 6)}`}</Reading>
          <Reading label="Gap">{fixed(c.upper(x) - c.lower(x), 6)}</Reading>
        </Readout>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">The two bounds and the curve at each x</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                x
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                {c.lowerText}
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                {name}
              </th>
              <th scope="col" className="py-1 font-normal">
                {c.upperText}
              </th>
            </tr>
          </thead>
          <tbody>
            {SQUEEZE_POINTS.map((point) => (
              <tr
                key={point}
                className={`border-b border-hairline ${point === x ? "bg-active-fill text-active-ink" : "text-ink"}`}
              >
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {point}
                  {point === x ? <span className="sr-only"> (chosen)</span> : null}
                </th>
                <td className="py-1 pr-4">{fixed(c.lower(point), 6)}</td>
                <td className="py-1 pr-4">{fixed(c.f(point) ?? 0, 6)}</td>
                <td className="py-1">{fixed(c.upper(point), 6)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The dashed curves are the bounds and the solid one is {name}; the ring at x = 0 marks the limit, {c.limit},
        which the curve never reaches there. At x = {x} the curve is held in a gap {fixed(c.upper(x) - c.lower(x), 6)}{" "}
        wide. {c.story}
      </p>
    </div>
  );
}
