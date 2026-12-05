"use client";

import { useState } from "react";
import { strRepr } from "@/lib/viz/python";
import { PARSE_FILES, type ParseFileName, parseLines, parseSteps } from "@/lib/viz/files";
import { Choice, CodeLines, Printed, Readout, Reading, Steps } from "./controls";

const NAMES = Object.keys(PARSE_FILES) as ParseFileName[];

/**
 * A file of names and marks read into a list of tuples a line at a time:
 * the line, the fields split gives, and whether it is kept as a record or
 * raises ValueError and is counted as bad, with the error Python gives.
 * Built for the lesson on reading data from files.
 */
export function LineParser() {
  const [name, setName] = useState<ParseFileName>("marks.csv");
  const [step, setStep] = useState(0);
  const { steps, printed } = parseSteps(name);
  const rows = PARSE_FILES[name].split("\n").slice(0, -1);
  // Step 0 is before the loop; then one step for each line after the header; then the prints.
  const count = steps.length + 2;
  const at = Math.min(step, count - 1);
  const done = at === count - 1;
  const here = at >= 1 && !done ? steps[at - 1] : null;
  const last = at === 0 ? null : done ? steps[steps.length - 1] : here;

  const pick = (n: ParseFileName) => {
    setName(n);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="File" options={NAMES} value={name} onChange={pick} />
      <ol aria-label={`The lines of ${name}`} className="flex flex-col border border-hairline font-mono text-small">
        {rows.map((row, i) => {
          const now = here !== null && i === at;
          const past = done || (i >= 1 && i < at);
          return (
            <li
              key={i}
              className={`flex justify-between gap-3 border-b border-hairline px-3 py-1 last:border-b-0 ${
                now ? "bg-active-fill text-active-ink" : past || i === 0 ? "text-ink-faint" : "text-ink"
              }`}
            >
              <span className="break-all">{row === "" ? "(blank line)" : row}</span>
              <span className="shrink-0 text-mono-label uppercase">
                {i === 0 ? "header" : past || now ? (steps[i - 1].kept ? "kept" : "bad") : ""}
              </span>
            </li>
          );
        })}
      </ol>
      <CodeLines
        lines={parseLines(name)}
        current={at === 0 ? 0 : done ? 10 : here?.kept ? 7 : 9}
        label="The program that reads the file"
      />
      <Steps step={at} count={count} onStep={setStep} next="Read the next line" />
      <Readout className="flex flex-col gap-1">
        <Reading label="Fields" code>
          {here ? `[${here.fields.map(strRepr).join(", ")}]` : "–"}
        </Reading>
        <Reading label="marks" code>
          {last ? last.marks : "[]"}
        </Reading>
        <Reading label="bad" code>
          {last ? last.bad : 0}
        </Reading>
      </Readout>
      <Printed text={done ? printed : ""} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at === 0
          ? "rows[1:] leaves out the header, so the loop starts at the first line of data. Read the file a line at a time."
          : done
            ? `Every line has been read: ${steps.filter((s) => s.kept).length} kept, ${steps.filter((s) => !s.kept).length} bad. The bad lines were counted and the program went on, instead of stopping at the first.`
            : here?.kept
              ? `Two fields, and the mark is a whole number, so the record ${here.kept} is kept.`
              : `This line raises ${here?.error}. The except catches it, and bad goes up by 1.`}
      </p>
    </div>
  );
}
