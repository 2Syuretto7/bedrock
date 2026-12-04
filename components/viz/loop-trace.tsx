"use client";

import { useState } from "react";
import { LOOPS, traceLoop, type LoopName } from "@/lib/viz/control";
import { Choice, CodeLines, Label, Printed, Slider, Steps } from "./controls";

const NAMES = Object.keys(LOOPS) as LoopName[];
const py = (v: boolean) => (v ? "True" : "False");

/**
 * A while loop run pass by pass, as a trace table: the values before the
 * loop and after each pass, the condition checked each time round, and the
 * moment it turns False and the loop ends. Built for the lesson on while.
 */
export function LoopTrace() {
  const [name, setName] = useState<LoopName>("Digit sum");
  const program = LOOPS[name];
  const [start, setStart] = useState<number>(program.start);
  const [step, setStep] = useState(0);
  const { rows, printed } = traceLoop(program, start);
  const shown = Math.min(step, rows.length - 1);
  const over = step >= rows.length;
  const values = rows[shown];
  const holds = program.holds(values);
  const condition = program.names.reduce<string>(
    (text, n, i) => text.replace(new RegExp(`\\b${n}\\b`), String(values[i])),
    program.condition,
  );
  const code = program.code(start);
  const whileLine = code.findIndex((line) => line.startsWith("while"));

  const choose = (next: LoopName) => {
    setName(next);
    setStart(LOOPS[next].start);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Program" options={NAMES} value={name} onChange={choose} />
        <Slider
          code
          label="n to start"
          value={start}
          min={program.min}
          max={program.max}
          onChange={(v) => {
            setStart(v);
            setStep(0);
          }}
        />
      </div>
      <CodeLines label="The program" lines={code} current={over ? code.length - 1 : whileLine} />
      <Steps
        step={step}
        count={rows.length + 1}
        onStep={setStep}
        next="Check again"
        where={over ? "Loop over" : shown === 0 ? "Before the first pass" : `After pass ${shown}`}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {over
          ? `The loop made ${rows.length - 1} ${rows.length === 2 ? "pass" : "passes"}. Python carries on after it and prints the answer.`
          : `Python checks ${program.condition}: ${condition} is ${py(holds)}, so ${holds ? "the body runs once more." : "the loop is over."}`}
      </p>
      <div className="flex flex-col gap-2">
        <Label>Trace</Label>
        <table className="w-full border-y border-hairline text-left">
          <caption className="sr-only">{`The values of ${program.names.join(" and ")} before the loop and after each pass`}</caption>
          <thead>
            <tr className="border-b border-hairline">
              {["Pass", ...program.names, program.condition].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="py-2 pr-4 font-mono text-mono-label font-normal text-ink-faint"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, shown + 1).map((row, i) => (
              <tr
                key={i}
                aria-current={i === shown && !over ? "step" : undefined}
                className={`border-b border-hairline font-mono text-small transition-colors duration-150 ease-standard last:border-b-0 ${
                  i === shown && !over ? "bg-active-fill text-active-ink" : "text-ink"
                }`}
              >
                <td className="py-1.5 pr-4 pl-2">{i === 0 ? "before" : i}</td>
                {row.map((v, j) => (
                  <td key={j} className="py-1.5 pr-4">
                    {v}
                  </td>
                ))}
                <td className="py-1.5 pr-4">{py(program.holds(row))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Printed text={over ? printed : ""} />
    </div>
  );
}
