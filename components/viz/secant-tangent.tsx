"use client";

import { useState } from "react";
import { CURVE_NAMES, CURVES, type CurveName, fixed, SECANT_STEPS, secantSlope } from "@/lib/viz/calculus";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

type Side = "Right of a" | "Left of a";
const SIDES: Side[] = ["Right of a", "Left of a"];

/**
 * The secant through a point of a curve and a second point h along, and
 * its slope, for h from 1 down to 0.001 on either side: the slopes close
 * in on the slope of the tangent, the derivative, wherever there is one.
 * At the corner of |x| the slopes from the left and the right never meet.
 * Built for the lesson on the derivative.
 */
export function SecantTangent() {
  const [name, setName] = useState<CurveName>("x²");
  const [a, setA] = useState(1);
  const [h, setH] = useState<number>(0.5);
  const [side, setSide] = useState<Side>("Right of a");
  const c = CURVES[name];
  const signed = side === "Right of a" ? h : -h;
  const slope = secantSlope(c.f, a, signed);
  const exact = c.derivative(a);
  const fa = c.f(a);
  const line = (m: number) => (x: number) => fa + m * (x - a);

  const choose = (next: CurveName) => {
    setName(next);
    if (!CURVES[next].points.includes(a)) setA(CURVES[next].points[1]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Curve" options={CURVE_NAMES} value={name} onChange={choose} />
      <Choice code label="a" options={c.points} value={a} onChange={setA} />
      <Choice code label="h" options={[...SECANT_STEPS]} value={h as (typeof SECANT_STEPS)[number]} onChange={setH} />
      <Choice label="Second point" options={SIDES} value={side} onChange={setSide} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name}, the secant through x = ${a} and x = ${fixed(a + signed)} with slope ${fixed(slope, 4)}${
            exact === null
              ? ", and no tangent at this point"
              : `, and the tangent at x = ${a}, dashed, with slope ${fixed(exact, 4)}`
          }.`}
        >
          {(p) => (
            <>
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              {exact !== null ? (
                <path
                  d={p.path(line(exact))}
                  fill="none"
                  className="stroke-ink-faint"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
              ) : null}
              <path d={p.path(line(slope))} fill="none" className="stroke-ink-secondary" strokeWidth={1.5} />
              <circle cx={p.x(a)} cy={p.y(fa)} r={4} className="fill-ink" />
              <circle
                cx={p.x(a + signed)}
                cy={p.y(c.f(a + signed))}
                r={4}
                className="fill-canvas stroke-ink"
                strokeWidth={2}
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Secant slope">{fixed(slope, 6)}</Reading>
          <Reading label="Derivative">{exact === null ? "none" : fixed(exact, 6)}</Reading>
          <Reading label="Gap">{exact === null ? "–" : fixed(Math.abs(slope - exact), 6)}</Reading>
        </Readout>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">The secant&rsquo;s slope for each h, on the side chosen</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                h
              </th>
              <th scope="col" className="py-1 font-normal">
                Slope of the secant
              </th>
            </tr>
          </thead>
          <tbody>
            {SECANT_STEPS.map((step) => (
              <tr
                key={step}
                className={`border-b border-hairline ${step === h ? "bg-active-fill text-active-ink" : "text-ink"}`}
              >
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {side === "Right of a" ? step : fixed(-step)}
                  {step === h ? <span className="sr-only"> (chosen)</span> : null}
                </th>
                <td className="py-1">{fixed(secantSlope(c.f, a, side === "Right of a" ? step : -step), 6)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The solid line through the two dots is the secant, with slope (f({fixed(a + signed)}) − f({a})) ÷{" "}
        {fixed(signed)} = {fixed(slope, 6)}.{" "}
        {exact === null
          ? `At 0 the slopes from the right are all 1 and from the left all −1: they close in on no single number, so |x| has no derivative there.`
          : `As h shrinks the slopes close in on ${fixed(exact, 6)}, the slope of the dashed tangent: ${c.formula}.`}
      </p>
    </div>
  );
}
