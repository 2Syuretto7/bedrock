/**
 * Tracing and debugging, worked out for the visuals of Tracing and debugging: what each
 * name holds whenever a program reaches a line, which items a loop's bounds
 * visit, what a print put in a buggy program shows, and how a default list
 * remembers between calls. tests/unit/viz.test.ts runs each one in real
 * Python and checks it. Pure, and safe to send to the browser.
 */
import { listText } from "./collections";
import { strRepr } from "./python";

// ---------------------------------------------------------------------------
// Stopping at a line

/** One moment a program reaches a line, before running it: where it is, and every name there with its value. */
export type Reached = { line: number; where: string; names: [string, string][] };

export const STATE_PROGRAMS = {
  "Running total": ["scores = [4, 7, 2, 9]", "total = 0", "for s in scores:", "    total += s", "print(total)"],
  "A call in a loop": [
    "def double(n):",
    "    result = n * 2",
    "    return result",
    "",
    "total = 0",
    "for x in [3, 5]:",
    "    total += double(x)",
    "print(total)",
  ],
  "Euclid's algorithm": ["a, b = 84, 36", "while b != 0:", "    a, b = b, a % b", "print(a)"],
} as const;

export type StateProgram = keyof typeof STATE_PROGRAMS;

/** Every line each program reaches, in order, with the names of the frame running it, as Python's tracer sees them. */
export function stateRun(program: StateProgram): Reached[] {
  const out: Reached[] = [];
  const at = (line: number, names: [string, string][], where = "<module>") => out.push({ line, where, names });
  if (program === "Running total") {
    const scores = [4, 7, 2, 9];
    const list = listText(scores);
    at(1, []);
    at(2, [["scores", list]]);
    let total = 0;
    let s: number | null = null;
    const names = (): [string, string][] => [
      ["scores", list],
      ["total", String(total)],
      ...(s === null ? [] : ([["s", String(s)]] as [string, string][])),
    ];
    at(3, names());
    for (const x of scores) {
      s = x;
      at(4, names());
      total += x;
      at(3, names());
    }
    at(5, names());
  } else if (program === "A call in a loop") {
    at(1, []);
    at(5, []);
    let total = 0;
    let x: number | null = null;
    const names = (): [string, string][] => [
      ["total", String(total)],
      ...(x === null ? [] : ([["x", String(x)]] as [string, string][])),
    ];
    at(6, names());
    for (const value of [3, 5]) {
      x = value;
      at(7, names());
      at(2, [["n", String(value)]], "double");
      at(
        3,
        [
          ["n", String(value)],
          ["result", String(value * 2)],
        ],
        "double",
      );
      total += value * 2;
      at(6, names());
    }
    at(8, names());
  } else {
    let [a, b] = [84, 36];
    at(1, []);
    const names = (): [string, string][] => [
      ["a", String(a)],
      ["b", String(b)],
    ];
    at(2, names());
    while (b !== 0) {
      at(3, names());
      [a, b] = [b, a % b];
      at(2, names());
    }
    at(4, names());
  }
  return out;
}

// ---------------------------------------------------------------------------
// Where a loop starts and stops

export const BOUND_ITEMS = ["ant", "bee", "cat", "dog", "eel"] as const;

/** Loops over the list by index, some right and some a step off at one end. */
export const BOUND_LOOPS = {
  "range(len(xs))": "for i in range(len(xs)):",
  "range(1, len(xs))": "for i in range(1, len(xs)):",
  "range(len(xs) + 1)": "for i in range(len(xs) + 1):",
  "range(len(xs) - 1)": "for i in range(len(xs) - 1):",
} as const;

export type BoundLoop = keyof typeof BOUND_LOOPS;

export function boundLines(loop: BoundLoop): string[] {
  return [`xs = ${listText([...BOUND_ITEMS])}`, BOUND_LOOPS[loop], "    print(i, xs[i])"];
}

/** The indexes the loop visits, what it prints, and the error that stops it, if any. */
export function boundRun(loop: BoundLoop): { visited: number[]; printed: string; error: string | null } {
  const n = BOUND_ITEMS.length;
  const [start, stop] = {
    "range(len(xs))": [0, n],
    "range(1, len(xs))": [1, n],
    "range(len(xs) + 1)": [0, n + 1],
    "range(len(xs) - 1)": [0, n - 1],
  }[loop];
  const visited: number[] = [];
  let printed = "";
  for (let i = start; i < stop; i++) {
    visited.push(i);
    if (i >= n) return { visited, printed, error: "IndexError: list index out of range" };
    printed += `${i} ${BOUND_ITEMS[i]}\n`;
  }
  return { visited, printed, error: null };
}

// ---------------------------------------------------------------------------
// A print to look inside

/**
 * The best of three scores typed as text: max compares the strings, so
 * "9" beats "10". A plain print shows 9, which looks right; repr, an
 * f-string with = and type all show it is text.
 */
export const PROBE_LINES = ['scores = "7 9 10".split()', "best = max(scores)", 'print("Best:", best)'] as const;

/** The prints that can go after line 2, each a way to look at best. */
export const PROBES = {
  "print(best)": "print(best)",
  "print(repr(best))": "print(repr(best))",
  'print(f"{best=}")': 'print(f"{best=}")',
  "print(type(best))": "print(type(best))",
} as const;

export type Probe = keyof typeof PROBES;

export function probeLines(probe: Probe | null): string[] {
  return probe === null ? [...PROBE_LINES] : [PROBE_LINES[0], PROBE_LINES[1], PROBES[probe], PROBE_LINES[2]];
}

/** What the program prints with the probe in place. */
export function probeRun(probe: Probe | null): string {
  // max of the strings "7", "9" and "10" is "9", since "9" > "7" > "10" letter by letter.
  const best = "9";
  const shown = {
    "print(best)": best,
    "print(repr(best))": strRepr(best),
    'print(f"{best=}")': `best=${strRepr(best)}`,
    "print(type(best))": "<class 'str'>",
  } as const;
  return `${probe === null ? "" : `${shown[probe]}\n`}Best: ${best}\n`;
}

// ---------------------------------------------------------------------------
// A default list

/** The calls the program makes, each adding one name. */
export const DEFAULT_CALLS = ['add("Asha")', 'add("Ben")', 'add("Chen", [])', 'add("Dev")'] as const;

export function defaultLines(fixed: boolean): string[] {
  return fixed
    ? [
        "def add(name, names=None):",
        "    if names is None:",
        "        names = []",
        "    names.append(name)",
        "    return names",
        "",
        ...DEFAULT_CALLS.map((call) => `print(${call})`),
      ]
    : [
        "def add(name, names=[]):",
        "    names.append(name)",
        "    return names",
        "",
        ...DEFAULT_CALLS.map((call) => `print(${call})`),
      ];
}

/** What each call prints, and what the one default list holds after each call. */
export function defaultRun(fixed: boolean): { printed: string[]; shared: string[][] } {
  const shared: string[] = [];
  const printed: string[] = [];
  const after: string[][] = [];
  for (const call of DEFAULT_CALLS) {
    const name = /"(\w+)"/.exec(call)![1];
    const own = call.includes("[]");
    if (own || fixed) {
      printed.push(listText([name]));
    } else {
      shared.push(name);
      printed.push(listText(shared));
    }
    after.push([...shared]);
  }
  return { printed, shared: after };
}
