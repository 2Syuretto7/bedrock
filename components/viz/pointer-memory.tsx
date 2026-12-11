"use client";

import { useState } from "react";
import { addressOf, changedBy, charText, layout, PROGRAMS } from "@/lib/viz/pointers";
import { Choice, CodeLines, Steps } from "./controls";

const hex = (address: number) => `0x${address.toString(16)}`;

/**
 * A short C program run a line at a time beside the memory it uses: each
 * variable at its address with its size, the value it holds after the line,
 * and a pointer as the address it holds and the place that address is.
 * Built for the lessons on C, with its types and arrays, and on pointers.
 */
export function PointerMemory({ kind = "pointers" }: { kind?: "values" | "pointers" }) {
  const titles = PROGRAMS.filter((p) => p.kind === kind).map((p) => p.title);
  const [title, setTitle] = useState(titles[0]);
  const [step, setStep] = useState(0);
  const program = PROGRAMS.find((p) => p.title === title)!;
  const state = program.states[step];
  const changed = new Set(changedBy(program, step));
  const cells = layout(program).filter((c) => c.place in state);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Program"
        options={titles}
        value={title}
        onChange={(t) => {
          setTitle(t);
          setStep(0);
        }}
      />
      <CodeLines lines={program.lines} current={step} label={`${program.title}, in C`} />
      <Steps
        step={step}
        count={program.lines.length}
        onStep={setStep}
        where={`Line ${step + 1} of ${program.lines.length}`}
      />
      <div role="region" aria-label="Memory" tabIndex={0} className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">
            Memory after line {step + 1}: each place, its address, its size and its value
          </caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-3 font-normal">
                Address
              </th>
              <th scope="col" className="py-1 pr-3 font-normal">
                Place
              </th>
              <th scope="col" className="py-1 pr-3 font-normal">
                Bytes
              </th>
              <th scope="col" className="py-1 pr-3 font-normal">
                Value
              </th>
              <th scope="col" className="py-1 font-normal">
                <span className="sr-only">This line</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {cells.map((c) => {
              const value = state[c.place];
              const shown =
                typeof value === "string"
                  ? `${hex(addressOf(program, value))}, the address of ${value}`
                  : c.variable.type === "char"
                    ? `${charText(value)}, ${value}`
                    : String(value);
              const here = changed.has(c.place);
              return (
                <tr
                  key={c.place}
                  className={`border-b border-hairline transition-colors duration-150 ease-standard ${
                    here ? "bg-active-fill text-active-ink" : "text-ink"
                  }`}
                >
                  <td className="py-1 pr-3 text-ink-faint">{hex(c.address)}</td>
                  <th scope="row" className="py-1 pr-3 text-left font-normal">
                    {c.place}
                  </th>
                  <td className="py-1 pr-3">{c.size}</td>
                  <td className="py-1 pr-3">{shown}</td>
                  <td className="py-1 text-mono-label uppercase">{here ? "← this line" : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {program.notes[step]}
      </p>
    </div>
  );
}
