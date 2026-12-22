"use client";

import { useState } from "react";
import { NARROWINGS } from "@/lib/viz/narrowing";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

const TITLES = NARROWINGS.map((n) => n.title);

/**
 * A function read line by line, with the type TypeScript has worked out for
 * one name at each: a union that every check makes smaller. Built for the
 * lesson on TypeScript.
 */
export function TypeNarrowing() {
  const [title, setTitle] = useState(TITLES[0]);
  const [step, setStep] = useState(0);
  const { name, lines, stops } = NARROWINGS.find((n) => n.title === title)!;
  const stop = stops[step];

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Narrowed by"
        options={TITLES}
        value={title}
        onChange={(t) => {
          setTitle(t);
          setStep(0);
        }}
      />
      <Steps step={step} count={stops.length} onStep={setStep} where={`Line ${stop.line}`} />
      <CodeLines lines={lines} current={stop.line - 1} label={`A function that narrows ${name}`} />
      <Readout>
        <Reading label={name} code>
          {stop.type}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {stop.note}
      </p>
    </div>
  );
}
