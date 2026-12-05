"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Readout, Reading, Slider } from "./controls";

const STEPS = 32;

/**
 * A run of 32 steps that goes wrong at one step and stays wrong after it.
 * Place the first bad step, then check the middle of the steps still in
 * doubt, again and again: each check keeps the half where the fault must
 * begin, so five checks find any of the 32. Built for the lesson on
 * narrowing a bug down.
 */
export function HalvingSearch() {
  const [first, setFirst] = useState(20);
  const [lo, setLo] = useState(1);
  const [hi, setHi] = useState(STEPS);
  const [checked, setChecked] = useState<{ step: number; bad: boolean }[]>([]);
  const done = lo === hi;
  const mid = Math.floor((lo + hi) / 2);

  const place = (step: number) => {
    setFirst(step);
    setLo(1);
    setHi(STEPS);
    setChecked([]);
  };
  const check = () => {
    if (done) return;
    const bad = mid >= first;
    setChecked([...checked, { step: mid, bad }]);
    if (bad) setHi(mid);
    else setLo(mid + 1);
  };
  const last = checked.at(-1);

  return (
    <div className="flex flex-col gap-4">
      <Slider label="First bad step" value={first} min={1} max={STEPS} onChange={place} display={`step ${first}`} />
      <ol aria-label="The steps of the run" className="grid grid-cols-8 gap-1 sm:grid-cols-16">
        {Array.from({ length: STEPS }, (_, i) => i + 1).map((step) => {
          const inDoubt = step >= lo && step <= hi;
          const tried = checked.find((c) => c.step === step);
          const state = tried ? (tried.bad ? "checked, bad" : "checked, good") : inDoubt ? "in doubt" : "ruled out";
          return (
            <li
              key={step}
              aria-label={`Step ${step}: ${state}`}
              className={`flex flex-col items-center border py-1 font-mono text-mono-label ${
                inDoubt ? "border-active-ink bg-active-fill text-active-ink" : "border-hairline text-ink-faint"
              }`}
            >
              <span aria-hidden="true">{step}</span>
              <span aria-hidden="true">{tried ? (tried.bad ? "bad" : "ok") : " "}</span>
            </li>
          );
        })}
      </ol>
      <p className="text-small text-ink-secondary">
        Filled steps are still in doubt. A step marked ok or bad has been checked: the run was looked at just after it.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" aria-disabled={done} onClick={check}>
          {done ? "Found" : `Check after step ${mid}`}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => place(first)}>
          Start again
        </Button>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Steps in doubt">{done ? `step ${lo}` : `${lo} to ${hi}, ${hi - lo + 1} steps`}</Reading>
        <Reading label="Checks made">{checked.length}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {done
          ? `Found: step ${lo} is the first bad step, after ${checked.length} ${checked.length === 1 ? "check" : "checks"}. Halving needs at most 5 for 32 steps, as 2⁵ = 32.`
          : last
            ? `After step ${last.step} the run was ${last.bad ? `bad, so the fault begins at step ${last.step} or before` : `still good, so the fault begins after step ${last.step}`}. ${hi - lo + 1} steps are left in doubt.`
            : `The first bad step is placed at step ${first}; pretend not to know it. All ${STEPS} steps are in doubt, so check the middle.`}
      </p>
    </div>
  );
}
