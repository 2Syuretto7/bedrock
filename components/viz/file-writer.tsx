"use client";

import { useState } from "react";
import {
  FILE_BLOCKS,
  FILE_NAME,
  fileLines,
  fileRun,
  READERS,
  type ReaderName,
  SECOND_MODES,
  type SecondMode,
} from "@/lib/viz/files";
import { Choice, CodeLines, Printed, Readout, Reading, Steps } from "./controls";

const READER_NAMES = Object.keys(READERS) as ReaderName[];

/**
 * A file written by one block, written again or added to by a second, then
 * read back by a third, a block at a time: the lines of the block that has
 * just run, what the file holds once that block has closed it, each line
 * ending in its newline, and what reading it back prints. Built for the
 * lesson on files.
 */
export function FileWriter() {
  const [mode, setMode] = useState<SecondMode>("a");
  const [reader, setReader] = useState<ReaderName>("readlines()");
  const [step, setStep] = useState(0);
  const lines = fileLines(mode, reader);
  const run = fileRun(mode, reader);
  const block = step === 0 ? null : FILE_BLOCKS[step - 1];
  const text = run.after[step];
  const shown = text === null ? [] : text.split(/(?<=\n)/).filter(Boolean);

  const restart =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setStep(0);
    };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4">
        <Choice
          label="Second open"
          options={SECOND_MODES}
          value={mode}
          onChange={restart(setMode)}
          render={(m) => `"${m}"`}
        />
        <Choice label="Read with" options={READER_NAMES} value={reader} onChange={restart(setReader)} />
      </div>
      <CodeLines
        lines={lines}
        current={block ? block[0] : null}
        faint={(i) => block !== null && !block.includes(i)}
        label="The program that writes the file and reads it back"
      />
      <Steps step={step} count={FILE_BLOCKS.length + 1} onStep={setStep} next="Run the next block" />
      <Readout className="flex flex-col gap-2">
        <Reading label={FILE_NAME} code>
          {text === null ? "not made yet" : `${shown.length} line${shown.length === 1 ? "" : "s"}`}
        </Reading>
        <ol aria-label={`What ${FILE_NAME} holds`} className="flex flex-col border border-hairline">
          {shown.length === 0 ? (
            <li className="px-3 py-1 text-ink-faint">No file yet</li>
          ) : (
            shown.map((line, i) => (
              <li key={i} className="flex gap-3 border-b border-hairline px-3 py-1 last:border-b-0">
                <span className="text-ink">{line.replace("\n", "")}</span>
                <span className="text-ink-faint">{"\\n"}</span>
              </li>
            ))
          )}
        </ol>
      </Readout>
      <Printed text={step === FILE_BLOCKS.length ? run.printed : ""} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {step === 0
          ? `Nothing has run yet, so there is no ${FILE_NAME}. Run the program a block at a time.`
          : step === 1
            ? `"w" made the file and wrote two lines. Each ends in \\n, the newline character, which you see as the end of the line. The writes reach the file when the with block closes it.`
            : step === 2
              ? mode === "w"
                ? `"w" emptied the file before writing, so only the new line is left.`
                : `"a" kept what was there and added the new line on the end.`
              : reader === "read()"
                ? "read() gives the whole file as one string, newlines and all."
                : reader === "readlines()"
                  ? "readlines() gives a list of the lines, each still ending in its \\n."
                  : "A for loop over the file gives one line at a time, and strip() takes the \\n off each."}
      </p>
    </div>
  );
}
