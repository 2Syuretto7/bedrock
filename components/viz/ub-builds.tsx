"use client";

import { useState } from "react";
import { BUILDS, UB_PROGRAMS, type Build } from "@/lib/viz/ub";
import { Choice, CodeLines, Printed } from "./controls";

const NAMES = UB_PROGRAMS.map((p) => p.name);

/**
 * A program with undefined behaviour, built by g++ unoptimised, optimised
 * and with UndefinedBehaviorSanitizer: what each build prints, or that it
 * never stops, so the same source can be seen giving different answers and
 * the sanitiser naming the bug. Built for the lesson on undefined behaviour.
 */
export function UbBuilds() {
  const [name, setName] = useState(NAMES[0]);
  const [build, setBuild] = useState<Build>(BUILDS[0]);
  const program = UB_PROGRAMS.find((p) => p.name === name)!;
  const run = program.runs[build];

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Program" options={NAMES} value={name} onChange={setName} />
      <CodeLines lines={program.lines} label={`${program.name}, in C++`} />
      <Choice label="Built with g++" options={BUILDS} value={build} onChange={setBuild} code />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {program.notes[build]}
      </p>
      <Printed
        text={[...run.printed, ...(run.stops ? [] : ["(never stops: stopped after 2 seconds)"])].join("\n")}
        label="Printed"
      />
    </div>
  );
}
