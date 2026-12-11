"use client";

import { useState } from "react";
import { endsText, evaluate, expandRoots, factorisedText, minus, polynomialText } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
const signed = (n: number) => minus(String(n));
const less = (t: number) => (t === 0 ? "x" : `x ${t > 0 ? "−" : "+"} ${Math.abs(t)}`);

/**
 * A polynomial built from its roots, p(x) = ±(x − r₁)(x − r₂), with a third
 * factor for a cubic, drawn with its roots marked and expanded beside it,
 * with its degree and which way its graph heads at each end. A fourth
 * slider tries a number t in it, for the factor theorem: x − t is a factor
 * exactly when p(t) is 0. One square up the graph is 4. Built for the
 * lesson on quadratic graphs and polynomials.
 */
export function PolynomialRoots() {
  const [degree, setDegree] = useState(3);
  const [lead, setLead] = useState(1);
  const [r1, setR1] = useState(-2);
  const [r2, setR2] = useState(1);
  const [r3, setR3] = useState(3);
  const [t, setT] = useState(2);
  const rootList = degree === 3 ? [r1, r2, r3] : [r1, r2];
  const coefficients = expandRoots(lead, rootList);
  const distinct = [...new Set(rootList)].sort((p, q) => p - q);
  const value = evaluate(coefficients, t);
  const ends = endsText(degree, lead);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-6">
        <Choice
          label="Degree"
          options={[2, 3]}
          value={degree}
          onChange={setDegree}
          render={(v) => (v === 2 ? "2, a quadratic" : "3, a cubic")}
        />
        <Choice
          label="Leading coefficient"
          options={[1, -1]}
          value={lead}
          onChange={setLead}
          render={(v) => signed(v)}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Slider label="First root" value={r1} min={-4} max={4} display={signed(r1)} onChange={setR1} />
        <Slider label="Second root" value={r2} min={-4} max={4} display={signed(r2)} onChange={setR2} />
        {degree === 3 ? (
          <Slider label="Third root" value={r3} min={-4} max={4} display={signed(r3)} onChange={setR3} />
        ) : null}
        <Slider code label="Try x" value={t} min={-4} max={4} display={signed(t)} onChange={setT} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          yUnit={4}
          every={2}
          label={`The graph of p(x) = ${polynomialText(coefficients)}, which meets the x-axis at ${distinct
            .map(signed)
            .join(", ")} and ${ends}.`}
        >
          {(p) => (
            <>
              <path d={p.path((x) => evaluate(coefficients, x))} fill="none" className="stroke-link" strokeWidth={2} />
              <line
                x1={p.x(t)}
                x2={p.x(t)}
                y1={p.y(20)}
                y2={p.y(-20)}
                className="stroke-ink-secondary"
                strokeDasharray="4 4"
              />
              {distinct.map((r) => (
                <rect key={r} x={p.x(r) - 5} y={p.y(0) - 5} width={10} height={10} className="fill-ink" />
              ))}
              <rect
                x={p.x(t) - 5}
                y={p.y(Math.max(-21, Math.min(21, value))) - 5}
                width={10}
                height={10}
                className="fill-canvas stroke-ink"
                strokeWidth={2}
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Factorised">{`p(x) = ${factorisedText(lead, rootList)}`}</Reading>
          <Reading label="Expanded">{`p(x) = ${polynomialText(coefficients)}`}</Reading>
          <Reading label="Degree">{`${degree}, leading term ${polynomialText([lead, ...rootList.map(() => 0)])}`}</Reading>
          <Reading label="Ends">{ends}</Reading>
          <Reading label="Roots">{distinct.map(signed).join(", ")}</Reading>
          <Reading code label={`p(${signed(t)})`}>
            {value === 0 ? `0, so ${less(t)} is a factor` : `${signed(value)}, not 0, so ${less(t)} is not a factor`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The filled squares are the roots and the hollow square is the point at x = {signed(t)}, on the dashed line; one
        square up the graph is 4. Far from 0 the leading term outweighs the rest, so the graph {ends}.{" "}
        {distinct.length < rootList.length
          ? "A root repeated in the factors is one root on the graph, where the curve touches the axis or flattens through it. "
          : ""}
        {value === 0
          ? `p(${signed(t)}) is 0, so ${signed(t)} is a root and ${less(t)} is one of the factors.`
          : `p(${signed(t)}) is ${signed(value)}, so ${signed(t)} is not a root, and no factor is ${less(t)}.`}
      </p>
    </div>
  );
}
