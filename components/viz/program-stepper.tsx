"use client";

import { useState } from "react";
import type { ProgramLine } from "@/lib/viz/programs";
import { CodeLines, Printed, Steps } from "./controls";

/**
 * The finger moving down a program: one line at a time, top to bottom,
 * comments passed over without being read, and the output growing as each
 * line runs. Built for the first Python lesson.
 */
export function ProgramStepper({ program }: { program: ProgramLine[] }) {
  // The lines Python runs: everything but comments.
  const runs = program.flatMap((line, i) => (line.code.trimStart().startsWith("#") ? [] : [i]));
  const [step, setStep] = useState(-1);
  const current = step >= 0 ? runs[step] : null;
  const printed = program
    .slice(0, current === null ? 0 : current + 1)
    .map((line) => line.prints ?? "")
    .join("");
  const line = current === null ? null : program[current];

  return (
    <div className="flex flex-col gap-4">
      <CodeLines
        label="The program"
        lines={program.map((l) => l.code)}
        current={current}
        faint={(i) => !runs.includes(i)}
      />
      <Steps
        step={step + 1}
        count={runs.length + 1}
        onStep={(n) => setStep(n - 1)}
        next="Run the next line"
        where={current === null ? "Not started" : `Line ${current + 1}, the ${ordinal(step + 1)} line run`}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {line === null
          ? "Python has not started. Press Run the next line to move the finger to the first line it will run."
          : explain(line, program, current!)}
      </p>
      <Printed text={printed} />
    </div>
  );
}

function explain(line: ProgramLine, program: ProgramLine[], at: number): string {
  const skipped = program.slice(0, at).filter((l, i) => l.code.trimStart().startsWith("#") && i > lastRun(program, at));
  const passed = skipped.length ? `It passed over a comment without reading it. ` : "";
  if (!line.prints) return `${passed}This line prints nothing.`;
  if (line.prints === "\n") return `${passed}print() with nothing in its brackets prints an empty line.`;
  const after = line.prints.endsWith("\n")
    ? ", then moves to a new line"
    : " and stays on the same line, because end changed what comes after it";
  return `${passed}This line prints \u201c${line.prints.replace(/\n$/, "")}\u201d${after}.`;
}

/** The last line before this one that Python ran. */
function lastRun(program: ProgramLine[], at: number): number {
  for (let i = at - 1; i >= 0; i -= 1) if (!program[i].code.trimStart().startsWith("#")) return i;
  return -1;
}

const ordinal = (n: number) =>
  ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"][n - 1] ?? `${n}th`;
