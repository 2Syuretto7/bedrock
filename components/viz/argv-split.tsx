"use client";

import { useState } from "react";
import { argvText, COMMAND_LINES, type CommandLine, GREET, GREET_FILE, runGreet } from "@/lib/viz/cli";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const SHORT: Record<CommandLine, string> = {
  "python3 greet.py Asha": "Asha",
  "python3 greet.py Asha --times 2": "Asha --times 2",
  "python3 greet.py --shout Ravi": "--shout Ravi",
  'python3 greet.py "Asha Raja" --shout --times 2': '"Asha Raja" --shout --times 2',
  "python3 greet.py Asha Raja": "Asha Raja",
  "python3 greet.py --times 2": "--times 2",
  "python3 greet.py Asha --times two": "Asha --times two",
  "python3 greet.py Asha --times": "Asha --times",
  "python3 greet.py -h": "-h",
};

/**
 * One program run with different command lines. Each shows the words the
 * shell hands Python in sys.argv, what argparse makes of them, and what the
 * program prints, on standard output or, when argparse stops it, on
 * standard error with exit status 2. Every run is checked against real
 * Python. Built for the lesson on programs with a command line.
 */
export function ArgvSplit() {
  const [line, setLine] = useState<CommandLine>(COMMAND_LINES[0]);
  const run = runGreet(line);
  const stopped = run.namespace === null && run.status !== 0;

  return (
    <div className="flex flex-col gap-4">
      <CodeLines lines={GREET.replace(/\n$/, "").split("\n")} label={GREET_FILE} />
      <Choice
        label="After python3 greet.py"
        options={COMMAND_LINES}
        value={line}
        onChange={setLine}
        render={(l) => SHORT[l]}
      />
      <Printed label="At the terminal" text={line} />
      <Readout className="flex flex-col gap-1">
        <Reading label="sys.argv" code>
          {argvText(run.argv)}
        </Reading>
        <Reading label="args" code>
          {run.namespace ?? "none: argparse stopped the program"}
        </Reading>
        <Reading label="Exit status">{run.status}</Reading>
      </Readout>
      <Printed label="Standard output" text={run.stdout.replace(/\n$/, "")} empty="Nothing" />
      <Printed label="Standard error" text={run.stderr.replace(/\n$/, "")} empty="Nothing" />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {run.stdout.startsWith("usage")
          ? "-h is added by argparse for you: it prints the usage line and every argument with its help, then ends the program with status 0, before any of your code after parse_args runs."
          : stopped
            ? "argparse could not make sense of the arguments, so it printed the usage line and what was wrong to standard error and ended the program with status 2. None of the code after parse_args ran."
            : "The shell split the line into words, keeping the quoted words together, and Python put them in sys.argv. argparse matched them up: the word without dashes is name, --times takes the word after it and makes it an int, and --shout is True if it is there."}
      </p>
    </div>
  );
}
