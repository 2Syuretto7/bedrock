"use client";

import { useState } from "react";
import { AGE_LISTS, type AgeListName, CATCHES, type Catch, travel, travelLines } from "@/lib/viz/files";
import { Choice, CodeLines, Printed } from "./controls";

const LISTS = Object.keys(AGE_LISTS) as AgeListName[];

const MARK: Record<string, string> = {
  "raised here": "raises",
  "passed through": "passes it on",
  "caught here": "catches",
  "no error": "no error",
};

/**
 * An error raised deep in a chain of calls, travelling back up it until a
 * try catches it: the call stack with what each frame does with the error,
 * the program with its try where the learner puts it, and what is printed
 * or the error the program stops with. Built for the lesson on raising
 * errors.
 */
export function ErrorTravel() {
  const [place, setPlace] = useState<Catch>("nowhere");
  const [list, setList] = useState<AgeListName>("one negative");
  const { frames, printed, error } = travel(place, list);
  const lines = travelLines(place, list);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <Choice label="Catch the error" options={CATCHES} value={place} onChange={setPlace} />
        <Choice label="Ages" options={LISTS} value={list} onChange={setList} />
      </div>
      <CodeLines lines={lines} label="The program: check is called by average, which the program calls" />
      <ol aria-label="The call stack, the first call at the top" aria-live="polite" className="flex flex-col gap-1">
        {frames.map((frame, depth) => (
          <li
            key={frame.name}
            style={{ marginLeft: `${depth * 1.25}rem` }}
            className={`flex flex-wrap items-baseline justify-between gap-x-3 border px-3 py-1.5 font-mono text-small ${
              frame.fate === "caught here"
                ? "border-active-ink bg-active-fill text-active-ink"
                : frame.fate === "no error"
                  ? "border-hairline text-ink-faint"
                  : "border-hairline text-ink"
            }`}
          >
            <span>{frame.name}</span>
            <span className="text-mono-label uppercase">{MARK[frame.fate]}</span>
          </li>
        ))}
      </ol>
      <Printed text={error ? `${printed}Traceback (most recent call last):\n...\n${error}\n` : printed} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {frames.every((f) => f.fate === "no error")
          ? "No age is negative, so check never raises, and nothing needs catching."
          : place === "nowhere"
            ? "check raises the error. No call catches it, so it leaves check, then average, then the program, and stops it with a traceback that lists all three."
            : place === "in average"
              ? "check raises the error, and the try inside average's loop catches it at once: the bad age is skipped and the loop goes on, so average still returns a mean."
              : "check raises the error. average has no try, so the error leaves it half done, and the try around the call catches it."}
      </p>
    </div>
  );
}
