"use client";

import { useState } from "react";
import { aliveAfter, LIFETIME_PROGRAMS, printedAfter } from "@/lib/viz/lifetimes";
import { Choice, CodeLines, Label, Printed, Steps } from "./controls";

const TITLES = LIFETIME_PROGRAMS.map((p) => p.title);

/**
 * A C++ program run a line at a time, beside the objects alive after each
 * line and what the program has printed, so the moment each destructor
 * runs can be seen: at the end of a block, at a return, as an exception
 * passes, and when a smart pointer's last owner lets go. Built for the
 * lesson on resources and ownership.
 */
export function LifetimeStepper() {
  const [title, setTitle] = useState(TITLES[0]);
  const [step, setStep] = useState(0);
  const program = LIFETIME_PROGRAMS.find((p) => p.title === title)!;
  const current = program.steps[step];
  const alive = aliveAfter(program, step);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Program"
        options={TITLES}
        value={title}
        onChange={(t) => {
          setTitle(t);
          setStep(0);
        }}
      />
      <CodeLines lines={program.lines} current={current.line - 1} label={`${program.title}, in C++`} />
      <Steps
        step={step}
        count={program.steps.length}
        onStep={setStep}
        where={`Step ${step + 1} of ${program.steps.length}, line ${current.line}`}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {current.note}
      </p>
      <div className="flex flex-col gap-2">
        <Label>Objects alive</Label>
        <p aria-live="polite" className="flex min-h-8 flex-wrap gap-1">
          {alive.length === 0 ? (
            <span className="self-center font-mono text-small text-ink-faint">none</span>
          ) : (
            alive.map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="border border-active-ink bg-active-fill px-2.5 py-1 font-mono text-small text-active-ink"
              >
                {name}
              </span>
            ))
          )}
        </p>
      </div>
      <Printed text={printedAfter(program, step).join("\n")} label="Printed" />
    </div>
  );
}
