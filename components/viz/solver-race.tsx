"use client";

import { useState } from "react";
import {
  show,
  SOLVER_STEPS,
  SOLVERS,
  solverErrors,
  SYSTEM_NAMES,
  type Solver,
  type SystemName,
} from "@/lib/viz/numerical";
import { Choice, Readout, Reading, Slider } from "./controls";
import { LogPlot, raised } from "./log-plot";

const RUNS = Object.fromEntries(
  SYSTEM_NAMES.map((name) => [name, Object.fromEntries(SOLVERS.map((s) => [s, solverErrors(name, s)]))]),
) as Record<SystemName, Record<Solver, number[]>>;
const LOW = -10;
/** The error that counts as done. */
const DONE = 1e-6;

const share = (v: number) => {
  if (v >= 0.001) return show(v, 3);
  if (v < 10 ** LOW) return `below 10${raised(LOW)}`;
  const power = Math.floor(Math.log10(v));
  return `${show(v / 10 ** power, 1)} × 10${raised(power)}`;
};

const WORDS: Record<SystemName, string> = {
  "Strong diagonal":
    "Each unknown leans mostly on its own equation, and all four are quick. The diagonal is the same in every row, so dividing by it changes nothing for conjugate gradients.",
  "Weak diagonal":
    "Now the neighbours count for almost as much as the diagonal. Jacobi and Gauss–Seidel crawl, while conjugate gradients pays only for the square root of the condition number.",
  "Badly scaled":
    "The weak diagonal again, with each unknown in a unit of its own, some 30 times larger than others. That slows plain conjugate gradients badly, and dividing by the diagonal undoes it.",
};

/**
 * The error of four iterative solvers on one system, step by step on a log
 * scale: Jacobi, Gauss–Seidel, conjugate gradients, and conjugate gradients
 * with the diagonal as its preconditioner. Built for the lesson on
 * iterative solvers.
 */
export function SolverRace() {
  const [name, setName] = useState<SystemName>("Strong diagonal");
  const [solver, setSolver] = useState<Solver>("Jacobi");
  const [step, setStep] = useState(10);
  const runs = RUNS[name];
  const done = runs[solver].findIndex((v) => v <= DONE);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="System" options={SYSTEM_NAMES} value={name} onChange={setName} />
      <Choice label="Solver" options={SOLVERS} value={solver} onChange={setSolver} />
      <Slider label="Steps" value={step} min={0} max={SOLVER_STEPS} onChange={setStep} />
      <div className="flex flex-wrap items-start gap-6">
        <LogPlot
          steps={SOLVER_STEPS}
          high={0}
          low={LOW}
          marks={[0, 20, 40, 60]}
          label={`The error of ${solver} on a log scale against the number of steps. After ${step} it is ${share(runs[solver][step])}.`}
        >
          {(p) => (
            <>
              {SOLVERS.filter((s) => s !== solver).map((s) => (
                <path key={s} d={p.line(runs[s])} fill="none" className="stroke-ink-faint" strokeWidth={1} />
              ))}
              <path d={p.line(runs[solver])} fill="none" className="stroke-ink" strokeWidth={2} />
              <circle cx={p.x(step)} cy={p.y(runs[solver][step])} r={4} className="fill-ink" />
            </>
          )}
        </LogPlot>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Error now">{share(runs[solver][step])}</Reading>
          <Reading label="Steps to a millionth">{done < 0 ? `more than ${SOLVER_STEPS}` : done}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WORDS[name]} The solid line is the solver you chose, and the faint ones are the others.
      </p>
    </div>
  );
}
