"use client";

import { useState } from "react";
import { RETURNERS, type ReturnerName, returnedValue, returnLines, returnOutput } from "@/lib/viz/functions";
import { Choice, CodeLines, Printed, Readout, Reading, Slider } from "./controls";

const NAMES = Object.keys(RETURNERS) as ReturnerName[];

/**
 * A function called with an argument you choose: the lines of its body that
 * run, the return that ends the call, and the value the call hands back,
 * which the program keeps and prints. A body that only prints hands back
 * None. Built for the lesson on return values.
 */
export function ReturnTracer() {
  const [name, setName] = useState<ReturnerName>("first_factor");
  const [pick, setPick] = useState(7);
  const { param, values } = RETURNERS[name];
  const arg = values[Math.min(pick, values.length - 1)];
  const trace = RETURNERS[name].trace(arg);
  const lines = returnLines(name, arg);
  // Body line k is line k + 1 of the program, after the def line.
  const current = trace.returnedAt === null ? null : trace.returnedAt + 1;
  const ran = new Set(trace.ran.map((k) => k + 1));
  const bodyEnd = RETURNERS[name].body.length;

  const choose = (next: ReturnerName) => {
    setName(next);
    setPick(Math.floor(RETURNERS[next].values.length / 2));
  };

  return (
    <div className="flex flex-col gap-4">
      <Slider
        code
        label={param}
        value={Math.min(pick, values.length - 1)}
        min={0}
        max={values.length - 1}
        display={arg}
        onChange={setPick}
      />
      <Choice code label="Function" options={NAMES} value={name} onChange={choose} />
      <CodeLines
        label="The program, with the return that ended the call marked"
        lines={lines}
        current={current}
        faint={(line) => line >= 1 && line <= bodyEnd && !ran.has(line)}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Lines of the body run">{trace.ran.map((k) => k + 2).join(", ")}</Reading>
        {name === "first_factor" ? <Reading label="Passes of the loop">{trace.passes}</Reading> : null}
        <Reading label="Ended by">
          {trace.returnedAt === null ? "running off the end of the body" : `the return on line ${trace.returnedAt + 2}`}
        </Reading>
        <Reading label="Returned">{returnedValue(trace.returned)}</Reading>
      </Readout>
      <Printed text={returnOutput(name, arg)} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {trace.returnedAt === null
          ? `${name} prints, but has no return, so the call hands back None, and result is None.`
          : `The return on line ${trace.returnedAt + 2} ends the call at once: faint lines never ran. The call ${name}(${arg}) is replaced by ${returnedValue(trace.returned)}, which result keeps.`}
      </p>
    </div>
  );
}
