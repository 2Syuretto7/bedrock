"use client";

import { useState } from "react";
import type { TraceLine } from "@/lib/viz/programs";
import { CodeLines, Label, Printed, Steps } from "./controls";

/**
 * A trace, done for you one line at a time: the right side worked out
 * with the values the names have at that moment, then the label tied to
 * the result. Built for the lesson on variables, to show that a name holds
 * a value, not a link to where the value came from.
 */
export function NameTrace({ program }: { program: TraceLine[] }) {
  const [step, setStep] = useState(0);
  const current = step - 1;
  const line = current >= 0 ? program[current] : null;
  const before = current > 0 ? new Map(program[current - 1].names) : new Map<string, string>();
  const names = line?.names ?? [];
  const printed = program
    .slice(0, current + 1)
    .map((l) => l.prints ?? "")
    .join("");

  return (
    <div className="flex flex-col gap-4">
      <CodeLines label="The program" lines={program.map((l) => l.code)} current={line ? current : null} />
      <Steps
        step={step}
        count={program.length + 1}
        onStep={setStep}
        next="Run the next line"
        where={line ? `After line ${current + 1}` : "Not started"}
      />
      <div aria-live="polite" className="flex flex-col gap-4">
        {line?.working ? (
          <div className="flex flex-col gap-2">
            <Label>Right side first</Label>
            <p className="font-mono text-small text-ink">{line.working.join("  →  ")}</p>
          </div>
        ) : null}
        <div className="flex flex-col gap-2">
          <Label>Names and their values</Label>
          {names.length === 0 ? (
            <p className="text-small text-ink-faint">No names yet.</p>
          ) : (
            <ul className="grid grid-cols-1 border-t border-l border-hairline sm:grid-cols-3">
              {names.map(([name, value]) => {
                const was = before.get(name);
                const change = was === undefined ? "new" : was !== value ? `was ${was}` : null;
                return (
                  <li
                    key={name}
                    className={`flex items-baseline justify-between gap-3 border-r border-b border-hairline px-3 py-2 transition-colors duration-150 ease-standard ${
                      change ? "bg-active-fill text-active-ink" : "text-ink"
                    }`}
                  >
                    <span className="font-mono text-small">{name}</span>
                    <span className="font-mono text-h5">{value}</span>
                    <span className="min-w-12 text-right font-mono text-mono-label uppercase">{change ?? "same"}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      <Printed text={printed} />
    </div>
  );
}
