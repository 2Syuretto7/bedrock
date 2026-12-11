"use client";

import { useState } from "react";
import { qText } from "@/lib/viz/linear";
import { fixed2, POWER_NAMES, POWERS, type PowerName, powerSteps, qNum } from "@/lib/viz/spaces";
import { Choice, Readout, Reading, Steps } from "./controls";
import { MatrixGrid } from "./matrix-grid";

const COUNT = 11;

/**
 * Powers of a matrix, step by step: uₖ = Aᵏu₀ for k from 0 to 10, with
 * each entry as a bar. The part along the eigenvector of the largest
 * eigenvalue takes over, so the shares settle, as the eigenvalues say.
 * Built for the lesson on diagonalisation.
 */
export function PowerSteps() {
  const [name, setName] = useState<PowerName>("Two cities");
  const [step, setStep] = useState(0);
  const { a, start, story } = POWERS[name];
  const all = powerSteps(a, start, COUNT);
  const u = all[step];
  const values = u.map(qNum);
  const total = values.reduce((t, v) => t + Math.abs(v), 0) || 1;
  const exact = u.every((x) => x.d <= 10000);

  const choose = (next: PowerName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={POWER_NAMES} value={name} onChange={choose} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-small text-ink">
        <div className="flex items-center gap-2">
          <span className="text-ink-faint">A</span>
          <MatrixGrid label="The matrix A" rows={a.map((r) => r.map(qText))} />
        </div>
      </div>
      <Steps step={step} count={COUNT} onStep={setStep} where={`k = ${step}`} />
      <div
        className="flex flex-col gap-2"
        role="img"
        aria-label={`The shares of the two entries of u${step}: ${values.map((v) => `${Math.round((100 * Math.abs(v)) / total)} per cent`).join(" and ")}.`}
      >
        {values.map((v, i) => (
          <div key={i} className="flex items-center gap-3 font-mono text-small">
            <span className="w-16 shrink-0 text-ink-faint">{`entry ${i + 1}`}</span>
            <div className="h-3 min-w-0 flex-1 border border-hairline">
              <div
                className="h-full bg-active-fill motion-safe:transition-[width] motion-safe:duration-150 motion-safe:ease-standard"
                style={{ width: `${(100 * Math.abs(v)) / total}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <Readout className="flex flex-col gap-2">
        <Reading code label={`u${step}`}>
          {exact ? `(${u.map(qText).join(", ")})` : `(${values.map(fixed2).join(", ")})`}
        </Reading>
        <Reading code label="as decimals">
          {`(${values.map((v) => (Math.abs(v) >= 1000 ? v.toExponential(3) : v.toFixed(4))).join(", ")})`}
        </Reading>
        <Reading code label="entry 1 / entry 2">
          {values[1] === 0 ? "none" : (values[0] / values[1]).toFixed(4)}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {story}
      </p>
    </div>
  );
}
