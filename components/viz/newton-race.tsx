"use client";

import { useState, type ReactNode } from "react";
import {
  RACE_FUNCTION_NAMES,
  RACE_METHODS,
  RACE_STEPS,
  race,
  show,
  type RaceFunction,
  type RaceMethod,
} from "@/lib/viz/optimisation";
import { Choice, Label, Slider } from "./controls";
import { LogPlot, raised } from "./log-plot";

const RUNS = Object.fromEntries(
  RACE_FUNCTION_NAMES.map((name) => [
    name,
    Object.fromEntries(RACE_METHODS.map((method) => [method, race(name, method)])),
  ]),
) as Record<RaceFunction, Record<RaceMethod, ReturnType<typeof race>>>;

const LINES: Record<RaceMethod, { className: string; dash?: string; words: string }> = {
  Descent: { className: "stroke-ink-secondary", dash: "2 3", words: "dotted" },
  BFGS: { className: "stroke-ink", dash: "7 4", words: "dashed" },
  Newton: { className: "stroke-link", words: "solid" },
};

const FORMULAS: Record<RaceFunction, ReactNode> = {
  "Quadratic, κ = 100": "12.625x² + 24.75xy + 12.625y²",
  "Three exponentials": (
    <>
      e<sup>x + 3y − 0.1</sup> + e<sup>x − 3y − 0.1</sup> + e<sup>−x − 0.1</sup>
    </>
  ),
};

/** An error in full while it is large enough to read, and as a power of ten after that. */
const size = (v: number) => {
  if (v >= 0.001) return show(v, 4);
  const power = Math.floor(Math.log10(v));
  return power <= -13 ? `below 10${raised(-12)}` : `${show(v / 10 ** power, 1)} × 10${raised(power)}`;
};

/**
 * Gradient descent, BFGS and Newton's method on the same convex function,
 * each with backtracking from t = 1: the error on a log scale against the
 * number of steps, and each method's error and accepted step length at the
 * chosen step. Built for the lesson on Newton's method.
 */
export function NewtonRace() {
  const [name, setName] = useState<RaceFunction>("Three exponentials");
  const [step, setStep] = useState(4);
  const runs = RUNS[name];
  const at = (method: RaceMethod) => runs[method][Math.min(step, runs[method].length - 1)];
  const done = (method: RaceMethod) => step >= runs[method].length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={RACE_FUNCTION_NAMES} value={name} onChange={setName} />
      <p className="font-mono text-small text-ink-secondary">{FORMULAS[name]}</p>
      <Slider label="Step" value={step} min={0} max={RACE_STEPS} onChange={setStep} />
      <div className="flex flex-wrap items-start gap-6">
        <LogPlot
          steps={RACE_STEPS}
          high={2}
          low={-12}
          marks={[0, 10, 20, 30]}
          label={`The error on a log scale against the number of steps, for ${RACE_METHODS.map((method) => `${method}, whose line is ${LINES[method].words}`).join("; ")}. After ${step} steps the errors are ${RACE_METHODS.map((method) => size(at(method).error)).join(", ")}.`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(step)}
                x2={p.x(step)}
                y1={p.y(100)}
                y2={p.y(1e-12)}
                className="stroke-ink-faint"
                strokeDasharray="1 3"
              />
              {RACE_METHODS.map((method) => (
                <path
                  key={method}
                  d={p.line(runs[method].map((r) => r.error))}
                  fill="none"
                  className={LINES[method].className}
                  strokeWidth={2}
                  strokeDasharray={LINES[method].dash}
                />
              ))}
            </>
          )}
        </LogPlot>
        <table aria-live="polite" className="font-mono text-small text-ink">
          <thead>
            <tr>
              {["Method", "Error", "t"].map((head) => (
                <th key={head} scope="col" className="pr-4 pb-2 text-left font-normal">
                  <Label code={head === "t"}>{head}</Label>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RACE_METHODS.map((method) => (
              <tr key={method}>
                <th scope="row" className="pr-4 pb-1 text-left font-normal">
                  {method}
                </th>
                <td className="pr-4 pb-1">{size(at(method).error)}</td>
                <td className="pb-1">{step === 0 ? "none yet" : done(method) ? "done" : show(at(method).t, 4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {name === "Three exponentials"
          ? "Newton's curve falls away faster and faster, as its digits double. BFGS bends down too, once its matrix has learnt the curvature. Descent keeps to a straight line."
          : "Newton's method lands on the minimum in one step. BFGS needs a few to learn the matrix. Descent crawls, as κ is 100, and each step has to be short for the steep direction's sake."}{" "}
        Descent&apos;s line is dotted, BFGS&apos;s dashed and Newton&apos;s solid.
      </p>
    </div>
  );
}
