"use client";

import { useState } from "react";
import { STATE_PROGRAMS, type StateProgram, stateRun } from "@/lib/viz/debugging";
import { Choice, CodeLines, Label, Slider } from "./controls";

const PROGRAMS = Object.keys(STATE_PROGRAMS) as StateProgram[];
const ordinal = (n: number) => (n === 1 ? "first" : n === 2 ? "second" : n === 3 ? "third" : `${n}th`);

/**
 * A program stopped at a line, as a debugger stops at a breakpoint: choose
 * the line and which time it is reached, and see every name that call holds
 * there before the line runs. A loop's lines are reached again and again,
 * and a function's lines only while it is being called. Built for the
 * lesson on the state of a program.
 */
export function LineStop() {
  const [program, setProgram] = useState<StateProgram>("Running total");
  const run = stateRun(program);
  const lines = [...STATE_PROGRAMS[program]];
  const functions = lines.flatMap((l) => /^def (\w+)/.exec(l)?.[1] ?? []);
  const reachable = [...new Set(run.map((r) => r.line))].sort((a, b) => a - b);
  const [line, setLine] = useState<number>(reachable[2]);
  const [time, setTime] = useState(1);
  const arrivals = run.filter((r) => r.line === line);
  const at = arrivals[Math.min(time, arrivals.length) - 1];

  const choose = (next: StateProgram) => {
    setProgram(next);
    const lines = [...new Set(stateRun(next).map((r) => r.line))].sort((a, b) => a - b);
    setLine(lines[2]);
    setTime(1);
  };
  const pickLine = (next: number) => {
    setLine(next);
    setTime(1);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Program" options={PROGRAMS} value={program} onChange={choose} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Stop at line" options={reachable} value={line} onChange={pickLine} />
        <Slider
          label="Time it is reached"
          value={Math.min(time, arrivals.length)}
          min={1}
          max={arrivals.length}
          onChange={setTime}
          display={`${Math.min(time, arrivals.length)} of ${arrivals.length}`}
        />
      </div>
      <CodeLines lines={lines} current={line - 1} label="The program, stopped at the chosen line" />
      <div className="flex flex-col gap-2">
        <Label>{at.where === "<module>" ? "Names in the program" : `Names in this call of ${at.where}`}</Label>
        <table className="w-full border-y border-hairline text-left">
          <caption className="sr-only">The names and their values when the program stops</caption>
          <thead>
            <tr className="border-b border-hairline">
              {["Name", "Value"].map((heading) => (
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
            {at.names.length === 0 ? (
              <tr>
                <td colSpan={2} className="py-2 font-mono text-small text-ink-faint">
                  No names yet
                </td>
              </tr>
            ) : (
              at.names.map(([name, value]) => (
                <tr key={name} className="border-b border-hairline last:border-b-0">
                  <th scope="row" className="py-2 pr-4 font-mono text-small font-normal text-ink">
                    {name}
                  </th>
                  <td className="py-2 pr-4 font-mono text-small break-all text-ink">{value}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Line ${line} is reached ${arrivals.length} ${arrivals.length === 1 ? "time" : "times"}. Stopped the ${ordinal(
          Math.min(time, arrivals.length),
        )} time, before it runs, ${
          at.where === "<module>"
            ? "the program holds the names above."
            : `the call of ${at.where} holds only its own names; the program's wait until it returns.`
        }${functions.length > 0 ? ` The table leaves out the function ${functions.join(" and ")}, which exists once its def has run.` : ""}`}
      </p>
    </div>
  );
}
