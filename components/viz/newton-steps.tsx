"use client";

import { useState } from "react";
import { fixed, NEWTON_CASES, NEWTON_NAMES, type NewtonName, newtonSteps } from "@/lib/viz/calculus";
import { Choice, Readout, Reading, Steps } from "./controls";
import { Plane } from "./plane";

const STEPS = 6;

/** A number in scientific form, such as 3.2e−9, for an error that falls fast. */
const tiny = (x: number) => (x === 0 ? "0" : x.toExponential(1).replace("-", "−"));

/**
 * Newton's method one step at a time: the tangent at the current guess,
 * and the next guess where it meets the x-axis. A table of the guesses
 * and their errors shows the correct digits doubling near a root, and one
 * function shows the method cycling for ever from a bad start. Built for
 * the lesson on linear approximation and Newton's method.
 */
export function NewtonSteps() {
  const [name, setName] = useState<NewtonName>("x² − 2");
  const [start, setStart] = useState(1);
  const [step, setStep] = useState(0);
  const c = NEWTON_CASES[name];
  const points = newtonSteps(name, start, STEPS + 1);
  const here = points[step];
  const next = points[step + 1];
  const slope = c.df(here.x);
  const tangent = (x: number) => here.fx + slope * (x - here.x);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Function"
        options={NEWTON_NAMES}
        value={name}
        onChange={(v) => {
          setName(v);
          setStart(NEWTON_CASES[v].starts[0]);
          setStep(0);
        }}
      />
      <Choice
        code
        label="x₀"
        options={c.starts}
        value={start}
        onChange={(v) => {
          setStart(v);
          setStep(0);
        }}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={c.view}
          label={`The curve y = ${name}, the tangent at x = ${fixed(here.x, 4)}, and where it meets the x-axis, at x = ${fixed(next.x, 4)}.`}
        >
          {(p) => (
            <>
              <path d={p.path(c.f)} fill="none" className="stroke-link" strokeWidth={2} />
              <path
                d={p.path(tangent)}
                fill="none"
                className="stroke-ink-faint"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
              <line
                x1={p.x(here.x)}
                x2={p.x(here.x)}
                y1={p.y(0)}
                y2={p.y(here.fx)}
                className="stroke-ink-faint"
                strokeWidth={1}
              />
              <circle cx={p.x(here.x)} cy={p.y(here.fx)} r={4} className="fill-ink" />
              <circle cx={p.x(next.x)} cy={p.y(0)} r={4} className="fill-canvas stroke-ink" strokeWidth={2} />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label={`x${"₀₁₂₃₄₅₆"[step]}`}>
            {fixed(here.x, 10)}
          </Reading>
          <Reading code label={`f(x${"₀₁₂₃₄₅₆"[step]})`}>
            {fixed(here.fx, 10)}
          </Reading>
          <Reading code label="slope">
            {fixed(slope, 6)}
          </Reading>
          <Reading code label={`x${"₀₁₂₃₄₅₆"[step + 1]}`}>
            {fixed(next.x, 10)}
          </Reading>
        </Readout>
      </div>
      <Steps step={step} count={STEPS} onStep={setStep} next="Next step" where={`Tangent at x${"₀₁₂₃₄₅₆"[step]}`} />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Each guess and how far it is from the root</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                n
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                xₙ
              </th>
              <th scope="col" className="py-1 font-normal">
                Distance from the root
              </th>
            </tr>
          </thead>
          <tbody>
            {points.slice(0, step + 2).map((pt, n) => (
              <tr
                key={n}
                className={`border-b border-hairline ${n === step ? "bg-active-fill text-active-ink" : "text-ink"}`}
              >
                <th scope="row" className="py-1 pr-4 text-left font-normal">
                  {n}
                </th>
                <td className="py-1 pr-4">{fixed(pt.x, 12)}</td>
                <td className="py-1">{tiny(Math.abs(pt.x - c.root))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        The dashed tangent at the filled dot meets the x-axis at the hollow one, the next guess: x − f(x) ÷ f′(x) ={" "}
        {fixed(here.x, 6)} − {fixed(here.fx, 6)} ÷ {fixed(slope, 6)} = {fixed(next.x, 6)}. {c.story}
      </p>
    </div>
  );
}
