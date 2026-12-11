"use client";

import { useState } from "react";
import { LOOKUP_START, LOOKUP_STEPS, lookupAfter, varsText } from "@/lib/viz/objects";
import { CodeLines, Readout, Reading, Steps } from "./controls";

const WHY = [
  "Neither object has a watts of its own, so both reads go on to the class and find 60.",
  "Assigning to a.watts gives a an attribute of its own. The class's watts is untouched, and b still reads it.",
  "Changing the class's watts changes what every object without its own reads: b now finds 40. a keeps its own 100.",
  "b.watts += 5 reads b.watts, found in the class as 40, and assigns 45 to b itself. The class keeps 40.",
  "del a.watts removes a's own attribute, so a reads through to the class again and finds 40.",
];

/**
 * Where Python finds an attribute: in the object itself first, then in its
 * class. Steps through assignments to an object, to the class, a += and a
 * del, showing each object's own attributes and where each read lands.
 * Built for the lesson on classes.
 */
export function AttributeLookup() {
  const [step, setStep] = useState(0);
  const state = lookupAfter(step);
  const lines = [...LOOKUP_START, ...LOOKUP_STEPS];

  return (
    <div className="flex flex-col gap-4">
      <Steps step={step} count={LOOKUP_STEPS.length + 1} onStep={setStep} next="Run the next line" />
      <CodeLines
        lines={lines}
        current={step === 0 ? null : LOOKUP_START.length + step - 1}
        faint={(i) => i >= LOOKUP_START.length + step}
        label="The program: a class with an attribute, two objects, then four lines run in turn"
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="vars(a)" code>
          {varsText(state.own.a)}
        </Reading>
        <Reading label="vars(b)" code>
          {varsText(state.own.b)}
        </Reading>
        <Reading label="Lamp.watts" code>
          {state.cls}
        </Reading>
      </Readout>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Each attribute read, its value, and where Python found it</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-4 font-normal">
                Read
              </th>
              <th scope="col" className="py-1 pr-4 font-normal">
                Value
              </th>
              <th scope="col" className="py-1 font-normal">
                Found in
              </th>
            </tr>
          </thead>
          <tbody>
            {state.reads.map((r) => (
              <tr key={r.read} className="border-b border-hairline last:border-b-0">
                <td className="py-1 pr-4">{r.read}</td>
                <td className="py-1 pr-4">{r.value}</td>
                <td className="py-1 text-ink-secondary">{r.found}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WHY[step]}
      </p>
    </div>
  );
}
