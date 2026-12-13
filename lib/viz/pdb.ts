/**
 * Debuggers, worked out for their visual: two pdb sessions, as Python 3.14
 * prints them, one stepping through a program from breakpoint() and one
 * looking round the frames a crash left. Each step is a command typed at
 * the (Pdb) prompt, what pdb printed, and the line of the program it then
 * stands on. tests/unit/viz-testing.test.ts types the same commands into
 * real pdb and checks every line, with the folder taken out of the paths.
 * Pure, and safe to send to the browser.
 */

export type PdbStep = {
  /** What was typed at the prompt. */
  command: string;
  /** What pdb printed in answer. */
  output: string[];
  /** The line of the program pdb stands on afterwards, counted from 1. */
  line: number;
  /** What the command did, in words. */
  note: string;
};

export type PdbSession = {
  file: string;
  source: string[];
  /** The command line that starts it, and what is typed at Python's own prompt, if anything. */
  command: string;
  typed?: string;
  /** What the program prints to standard output before pdb takes over. */
  printed: string[];
  /** The traceback on standard error, if it crashed. */
  traceback: string[];
  /** Where pdb first stops: its first two lines, and the line it stands on. */
  start: { output: string[]; line: number; note: string };
  steps: PdbStep[];
};

const STEPPING_SOURCE = [
  "def average(xs):",
  "    total = 0",
  "    for x in xs:",
  "        total += x",
  "    return total / len(xs)",
  "",
  "",
  "def report(groups):",
  "    for name, xs in groups.items():",
  "        breakpoint()",
  "        mean = average(xs)",
  "        print(name, mean)",
  "",
  "",
  'report({"tea": [3, 5], "coffee": []})',
];

const CRASH_SOURCE = STEPPING_SOURCE.filter((l) => !l.includes("breakpoint()"));

const at = (file: string, line: number, fn: string, text: string) => [`> ${file}(${line})${fn}()`, `-> ${text}`];

export const SESSIONS: Record<"stepping" | "crash", PdbSession> = {
  stepping: {
    file: "report.py",
    source: STEPPING_SOURCE,
    command: "python report.py",
    printed: [],
    traceback: [],
    start: {
      output: at("report.py", 10, "report", "breakpoint()"),
      line: 10,
      note: "breakpoint() stops the program on its own line and hands the terminal to pdb.",
    },
    steps: [
      {
        command: "p name, xs",
        output: ["('tea', [3, 5])"],
        line: 10,
        note: "p prints an expression, worked out in the frame pdb stands in.",
      },
      {
        command: "n",
        output: at("report.py", 11, "report", "mean = average(xs)"),
        line: 11,
        note: "n, next, runs the current line and stops at the next line of the same function.",
      },
      {
        command: "s",
        output: ["--Call--", ...at("report.py", 1, "average", "def average(xs):")],
        line: 1,
        note: "s, step, goes into the call on the line: pdb stops as average is entered.",
      },
      {
        command: "n",
        output: at("report.py", 2, "average", "total = 0"),
        line: 2,
        note: "Now n moves through average a line at a time.",
      },
      {
        command: "n",
        output: at("report.py", 3, "average", "for x in xs:"),
        line: 3,
        note: "The line shown after -> is the next to run, not the last that ran.",
      },
      {
        command: "n",
        output: at("report.py", 4, "average", "total += x"),
        line: 4,
        note: "Into the loop, with x set to the first item.",
      },
      {
        command: "p total, x",
        output: ["(0, 3)"],
        line: 4,
        note: "Line 4 has not run yet, so total is still 0.",
      },
      {
        command: "r",
        output: ["--Return--", "> report.py(5)average()->4.0", "-> return total / len(xs)"],
        line: 5,
        note: "r, return, runs on until the function is about to return; ->4.0 is the value it returns.",
      },
      {
        command: "n",
        output: at("report.py", 12, "report", "print(name, mean)"),
        line: 12,
        note: "Back in report, with mean set.",
      },
      {
        command: "n",
        output: ["tea 4.0", ...at("report.py", 9, "report", "for name, xs in groups.items():")],
        line: 9,
        note: "The program's own output appears between pdb's lines.",
      },
      {
        command: "c",
        output: at("report.py", 10, "report", "breakpoint()"),
        line: 10,
        note: "c, continue, runs until something stops it again: here breakpoint(), on the next pass of the loop.",
      },
      {
        command: "p xs",
        output: ["[]"],
        line: 10,
        note: "The second group is empty, which average cannot divide by.",
      },
      {
        command: "n",
        output: at("report.py", 11, "report", "mean = average(xs)"),
        line: 11,
        note: "One more n to reach the call.",
      },
      {
        command: "n",
        output: ["ZeroDivisionError: division by zero", ...at("report.py", 11, "report", "mean = average(xs)")],
        line: 11,
        note: "n runs the call, which raises: pdb names the error and stays on the line that raised it in this frame.",
      },
    ],
  },
  crash: {
    file: "crash.py",
    source: CRASH_SOURCE,
    command: "python -i crash.py",
    typed: "import pdb; pdb.pm()",
    printed: ["tea 4.0"],
    traceback: [
      "Traceback (most recent call last):",
      '  File "crash.py", line 14, in <module>',
      '    report({"tea": [3, 5], "coffee": []})',
      "    ~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
      '  File "crash.py", line 10, in report',
      "    mean = average(xs)",
      '  File "crash.py", line 5, in average',
      "    return total / len(xs)",
      "           ~~~~~~^~~~~~~~~",
      "ZeroDivisionError: division by zero",
    ],
    start: {
      output: at("crash.py", 5, "average", "return total / len(xs)"),
      line: 5,
      note: "python -i keeps Python open after the crash, and pdb.pm() opens pdb on the frames the crash left, at the line that raised.",
    },
    steps: [
      {
        command: "w",
        output: [
          "  crash.py(14)<module>()",
          '-> report({"tea": [3, 5], "coffee": []})',
          "  crash.py(10)report()",
          "-> mean = average(xs)",
          ...at("crash.py", 5, "average", "return total / len(xs)"),
        ],
        line: 5,
        note: "w, where, prints the stack, oldest frame first; > marks the frame pdb stands in.",
      },
      {
        command: "p xs",
        output: ["[]"],
        line: 5,
        note: "Every variable of the frame that crashed is still there to read.",
      },
      {
        command: "u",
        output: at("crash.py", 10, "report", "mean = average(xs)"),
        line: 10,
        note: "u, up, moves to the caller's frame.",
      },
      {
        command: "p name",
        output: ["'coffee'"],
        line: 10,
        note: "In report's frame, name says which group had no items.",
      },
      {
        command: "d",
        output: at("crash.py", 5, "average", "return total / len(xs)"),
        line: 5,
        note: "d, down, moves back towards where it crashed.",
      },
    ],
  },
};

/** The commands of a session, one a line, as typed. */
export const typedCommands = (s: PdbSession) => [...(s.typed ? [s.typed] : []), ...s.steps.map((step) => step.command)];

/** What pdb prints on standard output for a session, prompts and all, as one text: what the test compares. */
export function pdbStdout(s: PdbSession): string {
  return [
    ...s.printed.map((l) => `${l}\n`),
    ...s.start.output.map((l) => `${l}\n`),
    ...s.steps.map((step) => `(Pdb) ${step.output.join("\n")}\n`),
  ].join("");
}

/** The terminal as it looks after the first `upto` steps: commands echoed, as on a screen. */
export function transcript(s: PdbSession, upto: number): string {
  const lines = [`$ ${s.command}`, ...s.printed, ...s.traceback];
  if (s.typed) lines.push(`>>> ${s.typed}`);
  lines.push(...s.start.output);
  for (const step of s.steps.slice(0, upto)) lines.push(`(Pdb) ${step.command}`, ...step.output);
  lines.push("(Pdb)");
  return lines.join("\n");
}
