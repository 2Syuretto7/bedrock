/**
 * What Python does in the programs the Conditions and loops visuals step through:
 * which branch of a chain runs, a while loop pass by pass, the numbers a
 * range gives, what break and continue let through, and which passes a
 * nested loop makes. tests/unit/viz.test.ts runs each one in real Python
 * and checks it against these.
 */

// ---------------------------------------------------------------------------
// if, elif and else

/** One branch of a chain: its keyword, the mark its condition tests against, and what it prints. */
export type ChainBranch = { keyword: "if" | "elif" | "else"; at: number | null; prints: string };

/** The grade chain, written in the right order and in the wrong one. */
export const CHAINS = {
  "Narrowest first": [
    { keyword: "if", at: 90, prints: "A" },
    { keyword: "elif", at: 70, prints: "B" },
    { keyword: "elif", at: 50, prints: "C" },
    { keyword: "else", at: null, prints: "D" },
  ],
  "Widest first": [
    { keyword: "if", at: 50, prints: "C" },
    { keyword: "elif", at: 70, prints: "B" },
    { keyword: "elif", at: 90, prints: "A" },
    { keyword: "else", at: null, prints: "D" },
  ],
} as const satisfies Record<string, readonly ChainBranch[]>;

export type ChainName = keyof typeof CHAINS;

/** The chain as Python code: two lines to a branch, its test and its print. */
export function chainLines(chain: readonly ChainBranch[]): string[] {
  return chain.flatMap((b) => [
    b.keyword === "else" ? "else:" : `${b.keyword} mark >= ${b.at}:`,
    `    print("${b.prints}")`,
  ]);
}

/**
 * Python's walk down a chain: each condition it checks and what it gave,
 * null for those it never reaches, and the branch it runs.
 */
export function runChain(
  chain: readonly ChainBranch[],
  mark: number,
): { checked: Array<boolean | null>; taken: number } {
  const checked: Array<boolean | null> = chain.map(() => null);
  for (const [i, b] of chain.entries()) {
    if (b.at === null) return { checked, taken: i };
    checked[i] = mark >= b.at;
    if (checked[i]) return { checked, taken: i };
  }
  return { checked, taken: -1 };
}

// ---------------------------------------------------------------------------
// while

export type LoopProgram = {
  /** The program, with the starting value put in. */
  code: (start: number) => string[];
  /** The names shown in the trace, in order. */
  names: string[];
  /** The values before the loop. */
  first: (start: number) => number[];
  /** The loop's condition, as written. */
  condition: string;
  /** The loop's condition, on the values. */
  holds: (values: number[]) => boolean;
  /** One pass of the body. */
  pass: (values: number[]) => number[];
  /** What the program prints once the loop is over. */
  prints: (values: number[]) => string;
  min: number;
  max: number;
  start: number;
};

export const LOOPS = {
  "Digit sum": {
    code: (start) => [
      `n = ${start}`,
      "total = 0",
      "while n > 0:",
      "    total = total + n % 10",
      "    n = n // 10",
      "print(total)",
    ],
    names: ["n", "total"],
    first: (start) => [start, 0],
    condition: "n > 0",
    holds: ([n]) => n > 0,
    pass: ([n, total]) => [Math.floor(n / 10), total + (n % 10)],
    prints: ([, total]) => `${total}\n`,
    min: 1,
    max: 9999,
    start: 4072,
  },
  Halving: {
    code: (start) => [
      `n = ${start}`,
      "steps = 0",
      "while n > 1:",
      "    n = n // 2",
      "    steps = steps + 1",
      "print(steps)",
    ],
    names: ["n", "steps"],
    first: (start) => [start, 0],
    condition: "n > 1",
    holds: ([n]) => n > 1,
    pass: ([n, steps]) => [Math.floor(n / 2), steps + 1],
    prints: ([, steps]) => `${steps}\n`,
    min: 1,
    max: 1000,
    start: 100,
  },
  "Three or half": {
    code: (start) => [
      `n = ${start}`,
      "steps = 0",
      "while n != 1:",
      "    if n % 2 == 0:",
      "        n = n // 2",
      "    else:",
      "        n = 3 * n + 1",
      "    steps = steps + 1",
      "print(steps)",
    ],
    names: ["n", "steps"],
    first: (start) => [start, 0],
    condition: "n != 1",
    holds: ([n]) => n !== 1,
    pass: ([n, steps]) => [n % 2 === 0 ? n / 2 : 3 * n + 1, steps + 1],
    prints: ([, steps]) => `${steps}\n`,
    min: 1,
    max: 20,
    start: 6,
  },
} as const satisfies Record<string, LoopProgram>;

export type LoopName = keyof typeof LOOPS;

/** Every pass of a while loop: the values before it starts and after each pass, and what it prints at the end. */
export function traceLoop(program: LoopProgram, start: number): { rows: number[][]; printed: string } {
  const rows = [program.first(start)];
  while (program.holds(rows.at(-1)!) && rows.length < 1000) rows.push(program.pass(rows.at(-1)!));
  return { rows, printed: program.prints(rows.at(-1)!) };
}

// ---------------------------------------------------------------------------
// range

/** The numbers range(start, stop, step) gives, as Python does; step is never 0. */
export function rangeValues(start: number, stop: number, step: number): number[] {
  if (step === 0) throw new RangeError("range() arg 3 must not be zero");
  const out: number[] = [];
  for (let v = start; step > 0 ? v < stop : v > stop; v += step) out.push(v);
  return out;
}

/** How Python writes the call: range(stop) when it can, then range(start, stop), then all three. */
export function rangeCall(start: number, stop: number, step: number): string {
  if (step === 1) return start === 0 ? `range(${stop})` : `range(${start}, ${stop})`;
  return `range(${start}, ${stop}, ${step})`;
}

// ---------------------------------------------------------------------------
// break and continue

export const SKIP_RULES = {
  "break at a digit": { test: "ch.isdigit()", word: "break" },
  "continue past a digit": { test: "ch.isdigit()", word: "continue" },
  "break at a space": { test: 'ch == " "', word: "break" },
  "continue past a vowel": { test: 'ch in "aeiou"', word: "continue" },
} as const;

export type SkipRule = keyof typeof SKIP_RULES;

export const SKIP_TEXTS = ["code 42 now", "R2 D2 is here", "loop 3 times"] as const;

export function skipLines(rule: SkipRule, text: string): string[] {
  const { test, word } = SKIP_RULES[rule];
  return [
    `text = "${text}"`,
    'kept = ""',
    "for ch in text:",
    `    if ${test}:`,
    `        ${word}`,
    "    kept = kept + ch",
    "print(kept)",
  ];
}

const matches = (rule: SkipRule, ch: string) => {
  const { test } = SKIP_RULES[rule];
  if (test === "ch.isdigit()") return /^[0-9]$/.test(ch);
  if (test === 'ch == " "') return ch === " ";
  return "aeiou".includes(ch);
};

export type CharFate = "kept" | "skipped" | "stopped" | "never reached";

/** What happens to each character: kept, skipped by continue, the one that hit break, or never reached. */
export function skipRun(rule: SkipRule, text: string): { fates: CharFate[]; kept: string } {
  const fates: CharFate[] = [];
  let kept = "";
  let stopped = false;
  for (const ch of text) {
    if (stopped) {
      fates.push("never reached");
      continue;
    }
    if (matches(rule, ch)) {
      if (SKIP_RULES[rule].word === "break") {
        fates.push("stopped");
        stopped = true;
      } else fates.push("skipped");
      continue;
    }
    fates.push("kept");
    kept += ch;
  }
  return { fates, kept };
}

// ---------------------------------------------------------------------------
// Nested loops

export const INNER = {
  "range(n)": { count: (n: number) => n * n, formula: "n × n", from: () => 0, to: (_i: number, n: number) => n },
  "range(i)": { count: (n: number) => (n * (n - 1)) / 2, formula: "n(n − 1) ÷ 2", from: () => 0, to: (i: number) => i },
  "range(i + 1)": {
    count: (n: number) => (n * (n + 1)) / 2,
    formula: "n(n + 1) ÷ 2",
    from: () => 0,
    to: (i: number) => i + 1,
  },
  "range(i, n)": {
    count: (n: number) => (n * (n + 1)) / 2,
    formula: "n(n + 1) ÷ 2",
    from: (i: number) => i,
    to: (_i: number, n: number) => n,
  },
} as const;

export type InnerRange = keyof typeof INNER;

export function nestedLines(n: number, inner: InnerRange): string[] {
  return [
    `n = ${n}`,
    "count = 0",
    "for i in range(n):",
    `    for j in ${inner}:`,
    "        count = count + 1",
    "print(count)",
  ];
}

/** Every pass of the inner body, in the order Python makes them, as [i, j]. */
export function nestedPasses(n: number, inner: InnerRange): Array<[number, number]> {
  const { from, to } = INNER[inner];
  const out: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) for (let j = from(i); j < to(i, n); j++) out.push([i, j]);
  return out;
}
