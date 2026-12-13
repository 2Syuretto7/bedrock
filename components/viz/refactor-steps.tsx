"use client";

import { useState } from "react";
import {
  CHECKS,
  changedLines,
  checkResults,
  matching,
  STEP_TITLES,
  stepLines,
  TAKEN,
  verdict,
  type Taken,
} from "@/lib/viz/refactoring";
import { Choice, CodeLines, Printed, Readout, Reading, Steps } from "./controls";

/**
 * Refactoring in small steps: a pricing function taken through three
 * refactorings, with the lines each step changed in full and the rest
 * faint, and five checks run after every step. Taken with a slip in the
 * third step, one check fails at once and names the step to undo. Built
 * for the lesson on refactoring.
 */
export function RefactorSteps() {
  const [step, setStep] = useState(0);
  const [taken, setTaken] = useState<Taken>(TAKEN[0]);
  const changed = changedLines(step, taken);
  const results = checkResults(step, taken);
  const calls = CHECKS.map(([kind, nights, member]) => `price("${kind}", ${nights}, ${member ? "True" : "False"})`);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="The steps are taken" options={TAKEN} value={taken} onChange={setTaken} />
      <Steps
        step={step}
        count={STEP_TITLES.length}
        onStep={setStep}
        where={`Step ${step + 1} of 4: ${STEP_TITLES[step]}`}
      />
      <CodeLines lines={stepLines(step, taken)} faint={(i) => step > 0 && !changed.has(i)} label="price.py" />
      <Printed text={calls.map((call, i) => `${call}  ->  ${results[i]}`).join("\n")} label="The five checks" />
      <Readout>
        <Reading label="Checks that print what they printed at step 1">{`${matching(step, taken)} of ${CHECKS.length}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict(step, taken)}
      </p>
    </div>
  );
}
