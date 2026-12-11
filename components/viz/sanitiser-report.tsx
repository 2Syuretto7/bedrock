"use client";

import { useState } from "react";
import { PROGRAMS, reportLines } from "@/lib/viz/sanitiser";
import { Choice, CodeLines, Steps } from "./controls";

const TITLES = PROGRAMS.map((p) => p.title);

/**
 * A C program with a memory bug, run a step at a time beside the heap's
 * blocks, each in use or freed; at the step where the bug happens, what
 * AddressSanitizer prints, pointing to the lines it names. Built for the
 * lesson on memory bugs and sanitisers.
 */
export function SanitiserReport() {
  const [title, setTitle] = useState(TITLES[0]);
  const [step, setStep] = useState(0);
  const program = PROGRAMS.find((p) => p.title === title)!;
  const current = program.steps[step];
  const last = step === program.steps.length - 1;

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
      <CodeLines lines={program.lines} current={current.line - 1} label={`${program.title}, in C`} />
      <Steps
        step={step}
        count={program.steps.length}
        onStep={setStep}
        where={`Step ${step + 1} of ${program.steps.length}, line ${current.line}`}
      />
      <div role="region" aria-label="The heap" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">The heap after this step: each block, its size and whether it is in use</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              {["Block", "Bytes", "State"].map((h) => (
                <th key={h} scope="col" className="py-1 pr-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {current.heap.length === 0 ? (
              <tr className="border-b border-hairline text-ink-faint">
                <td colSpan={3} className="py-1">
                  Nothing on the heap
                </td>
              </tr>
            ) : (
              current.heap.map((b, i) => (
                <tr
                  key={i}
                  className={`border-b border-hairline transition-colors duration-150 ease-standard ${
                    b.state === "freed" ? "text-ink-faint" : "text-ink"
                  }`}
                >
                  <th scope="row" className="py-1 pr-3 text-left font-normal">
                    {b.name}
                  </th>
                  <td className="py-1 pr-3">{b.bytes}</td>
                  <td className="py-1 uppercase text-mono-label">{b.state}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {current.note}
      </p>
      {last ? (
        <pre
          tabIndex={0}
          aria-label="What AddressSanitizer prints"
          className="dark overflow-x-auto border border-hairline bg-code-bg px-3 py-3 font-mono text-log text-code-ink"
        >
          {reportLines(program).join("\n")}
        </pre>
      ) : (
        <p className="font-mono text-mono-label text-ink-faint uppercase">
          Step on to the end to see what the sanitiser reports
        </p>
      )}
    </div>
  );
}
