"use client";

import { useState } from "react";
import { strRepr } from "@/lib/viz/python";
import { TRY_TEXTS, type TryText, tryLines, tryRun } from "@/lib/viz/files";
import { Choice, CodeLines, Printed, Readout, Reading, Steps, Toggle } from "./controls";

/**
 * A try statement with two excepts, else and finally, run a line at a
 * time for the text it is given: which lines run, which except Python
 * checks and which it skips, and what is printed. Without the except for
 * ZeroDivisionError, dividing by 0 runs finally and then stops the program.
 * Built for the lesson on catching errors.
 */
export function TryFlow() {
  const [text, setText] = useState<TryText>("4x");
  const [catchZero, setCatchZero] = useState(true);
  const [step, setStep] = useState(0);
  const lines = tryLines(text, catchZero);
  const { ran, printed, error } = tryRun(text, catchZero);
  const count = ran.length + 1;
  const at = Math.min(step, count - 1);
  const done = at === count - 1;
  const current = done ? null : ran[at];
  const seen = ran.slice(0, done ? ran.length : at + 1);
  // What is printed by the lines run so far: each print line prints one line of the output.
  const printLines = ran.filter((i) => lines[i].trim().startsWith("print("));
  const printedSoFar = printed
    .split("\n")
    .slice(0, seen.filter((i) => printLines.includes(i)).length)
    .map((l) => `${l}\n`)
    .join("");

  const pick = (t: TryText) => {
    setText(t);
    setStep(0);
  };
  const toggle = () => {
    setCatchZero(!catchZero);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <Choice label="text" code options={TRY_TEXTS} value={text} onChange={pick} render={(t) => strRepr(t)} />
        <Toggle on={catchZero} onClick={toggle}>
          except ZeroDivisionError
        </Toggle>
      </div>
      <CodeLines
        lines={lines}
        current={current}
        faint={(i) => done && !ran.includes(i)}
        label="The program with its try statement"
      />
      <Steps step={at} count={count} onStep={setStep} next="Run the next line" />
      <Readout>
        <Reading label="Lines run">{seen.map((i) => i + 1).join(", ")}</Reading>
      </Readout>
      <Printed text={done && error ? `${printed}Traceback (most recent call last):\n...\n${error}\n` : printedSoFar} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {!done
          ? current === 2
            ? `int(${strRepr(text)}) ${text === "4x" ? "raises ValueError, so the rest of the try block is skipped." : "works."}`
            : current === 3
              ? text === "0"
                ? "100 // 0 raises ZeroDivisionError, so Python looks down the excepts for one that names it."
                : "No error, so when the try block ends Python skips every except and runs else."
              : lines[current ?? 0].startsWith("except")
                ? `Python checks this except against the error: ${
                    (text === "4x" && lines[current ?? 0].includes("ValueError")) ||
                    (text === "0" && lines[current ?? 0].includes("ZeroDivisionError"))
                      ? "it matches, so its block runs."
                      : "it does not match, so Python skips its block."
                  }`
                : `Line ${(current ?? 0) + 1} runs.`
          : error
            ? 'No except names ZeroDivisionError, so finally runs and then the error stops the program, and print("after") never runs. Faint lines did not run.'
            : "The whole try statement is done, and the program goes on after it. Faint lines did not run."}
      </p>
    </div>
  );
}
