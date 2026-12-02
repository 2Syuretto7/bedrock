"use client";

import { useState } from "react";
import { type Crash, type TracebackPart, tracebackParts } from "@/lib/viz/programs";
import { Choice, CodeLines, Label, Printed, Steps } from "./controls";

/** Reading from the bottom up: what each step points at, and what it tells you. */
const READING: Array<{
  parts: TracebackPart[];
  title: string;
  says: (crash: Crash) => string;
}> = [
  {
    parts: ["error"],
    title: "The last line: what went wrong",
    says: (crash) =>
      `The error's type, ${crash.error}, then its message in plain words. Most of the time this line alone tells you what to fix.`,
  },
  {
    parts: ["code", "marks"],
    title: "Above it: the line Python was running",
    says: (crash) =>
      crash.error === "SyntaxError"
        ? "The line Python could not read, with a mark where it gave up. Nothing ran, because Python checks the whole file first."
        : "The line of code that failed, with marks under the exact part, when Python can point at one.",
  },
  {
    parts: ["where"],
    title: "Above that: where it is",
    says: (crash) =>
      `The file and the line number, line ${crash.line}, marked in the program. Everything above that line has already run; nothing below it will.`,
  },
  {
    parts: ["header"],
    title: "The first line: always the same",
    says: () => "Traceback (most recent call last) is the same every time. You can skip it.",
  },
];

/**
 * A traceback read the way it should be, from the bottom up, for a choice
 * of crashes. Built for the lesson on errors; the program's failing line,
 * what it printed before the crash, and each part of the traceback are
 * marked in turn.
 */
export function TracebackReader({ crashes }: { crashes: Crash[] }) {
  const [name, setName] = useState(crashes[0].error);
  const [step, setStep] = useState(0);
  const crash = crashes.find((c) => c.error === name) ?? crashes[0];
  const lines = tracebackParts(crash.traceback);
  const reading = READING[step];

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Crash"
        options={crashes.map((c) => c.error)}
        value={crash.error}
        onChange={(next) => {
          setName(next);
          setStep(0);
        }}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label>{crash.file}</Label>
          <CodeLines
            label={`The program, ${crash.file}`}
            lines={crash.code.split("\n")}
            current={step >= 2 ? crash.line - 1 : null}
          />
        </div>
        <Printed text={crash.printed} label="Printed before the crash" />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Traceback</Label>
        <pre
          tabIndex={0}
          aria-label="The traceback"
          className="dark overflow-x-auto border border-hairline bg-code-bg py-3 font-mono text-log text-code-ink"
        >
          {lines.map((line, i) => {
            const here = reading.parts.includes(line.part);
            return (
              <div
                key={i}
                className={`flex min-w-max gap-3 pr-4 transition-colors duration-150 ease-standard ${
                  here ? "bg-active-fill text-active-ink" : ""
                }`}
              >
                <span aria-hidden="true" className="w-4 shrink-0 text-right">
                  {here ? "→" : ""}
                </span>
                <code>{line.text}</code>
              </div>
            );
          })}
        </pre>
      </div>
      <Steps
        step={step}
        count={READING.length}
        onStep={setStep}
        next="Read the next part up"
        where={`Part ${step + 1} of ${READING.length}, from the bottom`}
      />
      <div aria-live="polite" className="flex flex-col gap-1 border-l border-ink pl-4">
        <p className="text-small font-medium text-ink">{reading.title}</p>
        <p className="text-small text-ink-secondary">{reading.says(crash)}</p>
      </div>
    </div>
  );
}
