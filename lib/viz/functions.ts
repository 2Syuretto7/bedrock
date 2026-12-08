/**
 * Functions, worked out for the visuals of Functions: what a call prints,
 * which lines of a function run and what it returns, the frames a program
 * makes as it calls, how a call's arguments are matched to parameters, and
 * the calls a recursive function makes. tests/unit/viz.test.ts runs each
 * one in real Python and checks it. Pure, and safe to send to the browser.
 */

// ---------------------------------------------------------------------------
// Calling a function

export type Arg = string | number;

/** A value as it is written in a call: text in double quotes, as the lessons write it. */
export const argText = (value: Arg) => (typeof value === "string" ? `"${value}"` : String(value));

export const CALLS = {
  greet: {
    params: ["name", "times"],
    body: ["for k in range(times):", '    print("Hello,", name)'],
    values: [
      ["Asha", "Ravi", "Meera"],
      [0, 1, 2, 3],
    ],
    run: ([name, times]: Arg[]) => `Hello, ${name}\n`.repeat(Number(times)),
  },
  box: {
    params: ["width", "height"],
    body: ["for row in range(height):", '    print("#" * width)'],
    values: [
      [1, 2, 3, 4, 5, 6],
      [1, 2, 3, 4],
    ],
    run: ([width, height]: Arg[]) => `${"#".repeat(Number(width))}\n`.repeat(Number(height)),
  },
  area: {
    params: ["width", "height"],
    body: ['print("Area:", width * height)'],
    values: [
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
    ],
    run: ([width, height]: Arg[]) => `Area: ${Number(width) * Number(height)}\n`,
  },
} as const;

export type CallName = keyof typeof CALLS;

/** The program: the definition, then the call, if it is made. */
export function callLines(name: CallName, args: Arg[], called = true): string[] {
  const { params, body } = CALLS[name];
  const lines = [`def ${name}(${params.join(", ")}):`, ...body.map((line) => `    ${line}`)];
  return called ? [...lines, "", `${name}(${args.map(argText).join(", ")})`] : lines;
}

/** What the program prints: nothing at all unless the function is called. */
export const callOutput = (name: CallName, args: Arg[], called = true) => (called ? CALLS[name].run(args) : "");

// ---------------------------------------------------------------------------
// Returning

export type Returned = { kind: "int"; value: number } | { kind: "str"; value: string } | { kind: "none" };

/** How print shows a returned value. */
export const returnedText = (r: Returned) => (r.kind === "none" ? "None" : String(r.value));

/** A returned value as Python writes it as a value, text in quotes: 'pass', 7, None. */
export const returnedValue = (r: Returned) => (r.kind === "str" ? `'${r.value}'` : returnedText(r));

export type ReturnTrace = {
  /** The lines of the body that ran, counted from 0, each once. */
  ran: number[];
  /** The line whose return ended the call, or null when it ran off the end. */
  returnedAt: number | null;
  returned: Returned;
  /** Passes of the loop, for a body that has one. */
  passes: number;
  /** What the call itself printed. */
  printed: string;
};

const sorted = (lines: Iterable<number>) => [...new Set(lines)].sort((a, b) => a - b);

export const RETURNERS = {
  absolute: {
    param: "n",
    body: ["if n < 0:", "    return -n", "return n"],
    values: [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    trace(n: number): ReturnTrace {
      return n < 0
        ? { ran: [0, 1], returnedAt: 1, returned: { kind: "int", value: -n }, passes: 0, printed: "" }
        : { ran: [0, 2], returnedAt: 2, returned: { kind: "int", value: n }, passes: 0, printed: "" };
    },
  },
  first_factor: {
    param: "n",
    body: ["for d in range(2, n):", "    if n % d == 0:", "        return d", "return n"],
    values: Array.from({ length: 29 }, (_, k) => k + 2),
    trace(n: number): ReturnTrace {
      for (let d = 2; d < n; d++) {
        if (n % d === 0)
          return { ran: [0, 1, 2], returnedAt: 2, returned: { kind: "int", value: d }, passes: d - 1, printed: "" };
      }
      // A prime: the loop runs to its end, or never starts for 2, and the last line returns n.
      return {
        ran: sorted(n > 2 ? [0, 1, 3] : [0, 3]),
        returnedAt: 3,
        returned: { kind: "int", value: n },
        passes: Math.max(0, n - 2),
        printed: "",
      };
    },
  },
  grade: {
    param: "marks",
    body: ["if marks >= 75:", '    return "distinction"', "if marks >= 40:", '    return "pass"', 'return "fail"'],
    values: Array.from({ length: 21 }, (_, k) => k * 5),
    trace(marks: number): ReturnTrace {
      if (marks >= 75)
        return { ran: [0, 1], returnedAt: 1, returned: { kind: "str", value: "distinction" }, passes: 0, printed: "" };
      if (marks >= 40)
        return { ran: [0, 2, 3], returnedAt: 3, returned: { kind: "str", value: "pass" }, passes: 0, printed: "" };
      return { ran: [0, 2, 4], returnedAt: 4, returned: { kind: "str", value: "fail" }, passes: 0, printed: "" };
    },
  },
  double: {
    param: "n",
    body: ["print(n * 2)"],
    values: [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    trace(n: number): ReturnTrace {
      return { ran: [0], returnedAt: null, returned: { kind: "none" }, passes: 0, printed: `${n * 2}\n` };
    },
  },
} as const;

export type ReturnerName = keyof typeof RETURNERS;

/** The program: the definition, a call whose value is kept, and a print of it. */
export function returnLines(name: ReturnerName, arg: number): string[] {
  const { param, body } = RETURNERS[name];
  return [
    `def ${name}(${param}):`,
    ...body.map((line) => `    ${line}`),
    "",
    `result = ${name}(${arg})`,
    "print(result)",
  ];
}

/** Everything the program prints: what the call printed, then the value it returned. */
export function returnOutput(name: ReturnerName, arg: number): string {
  const trace = RETURNERS[name].trace(arg);
  return `${trace.printed}${returnedText(trace.returned)}\n`;
}

// ---------------------------------------------------------------------------
// Frames

/** A frame: global, or a call of a function, with its names in the order they were made. */
export type Frame = { name: string; names: Array<[string, string]> };

/**
 * One step of a program: the line about to run, counted from 0, with the
 * frames at that moment, outermost first; or a function returning a value.
 * The last step is the end, with the names left in the global frame.
 */
export type FrameStep = { line: number | null; returns?: string; frames: Frame[]; printed: string };

const G = (...names: Array<[string, string]>): Frame => ({ name: "global", names });
const F = (name: string, ...names: Array<[string, string]>): Frame => ({ name, names });

const BILL_GLOBALS: Array<[string, string]> = [
  ["rate", "18"],
  ["with_tax", "function"],
  ["bill", "function"],
];
const BILL_CALL = F("bill", ["a", "200"], ["b", "300"], ["subtotal", "500"]);

export const FRAME_PROGRAMS = {
  "A call inside a call": {
    code: [
      "rate = 18",
      "def with_tax(price):",
      "    tax = price * rate // 100",
      "    return price + tax",
      "def bill(a, b):",
      "    subtotal = a + b",
      "    return with_tax(subtotal)",
      "amount = bill(200, 300)",
      "print(amount)",
    ],
    steps: [
      { line: 0, frames: [G()], printed: "" },
      { line: 1, frames: [G(["rate", "18"])], printed: "" },
      { line: 4, frames: [G(["rate", "18"], ["with_tax", "function"])], printed: "" },
      { line: 7, frames: [G(...BILL_GLOBALS)], printed: "" },
      { line: 5, frames: [G(...BILL_GLOBALS), F("bill", ["a", "200"], ["b", "300"])], printed: "" },
      { line: 6, frames: [G(...BILL_GLOBALS), BILL_CALL], printed: "" },
      { line: 2, frames: [G(...BILL_GLOBALS), BILL_CALL, F("with_tax", ["price", "500"])], printed: "" },
      {
        line: 3,
        frames: [G(...BILL_GLOBALS), BILL_CALL, F("with_tax", ["price", "500"], ["tax", "90"])],
        printed: "",
      },
      {
        line: 3,
        returns: "590",
        frames: [G(...BILL_GLOBALS), BILL_CALL, F("with_tax", ["price", "500"], ["tax", "90"])],
        printed: "",
      },
      { line: 6, returns: "590", frames: [G(...BILL_GLOBALS), BILL_CALL], printed: "" },
      { line: 8, frames: [G(...BILL_GLOBALS, ["amount", "590"])], printed: "" },
      { line: null, frames: [G(...BILL_GLOBALS, ["amount", "590"])], printed: "590\n" },
    ] as FrameStep[],
  },
  "The same name twice": {
    code: [
      "count = 10",
      "def bump(count):",
      "    count = count + 1",
      "    return count",
      "result = bump(count)",
      "print(count, result)",
    ],
    steps: [
      { line: 0, frames: [G()], printed: "" },
      { line: 1, frames: [G(["count", "10"])], printed: "" },
      { line: 4, frames: [G(["count", "10"], ["bump", "function"])], printed: "" },
      { line: 2, frames: [G(["count", "10"], ["bump", "function"]), F("bump", ["count", "10"])], printed: "" },
      { line: 3, frames: [G(["count", "10"], ["bump", "function"]), F("bump", ["count", "11"])], printed: "" },
      {
        line: 3,
        returns: "11",
        frames: [G(["count", "10"], ["bump", "function"]), F("bump", ["count", "11"])],
        printed: "",
      },
      { line: 5, frames: [G(["count", "10"], ["bump", "function"], ["result", "11"])], printed: "" },
      { line: null, frames: [G(["count", "10"], ["bump", "function"], ["result", "11"])], printed: "10 11\n" },
    ] as FrameStep[],
  },
} as const;

export type FrameProgramName = keyof typeof FRAME_PROGRAMS;

// ---------------------------------------------------------------------------
// Matching arguments to parameters

export type Param = { name: string; default?: number };
export type CallArgument = { keyword?: string; value: number };
export type Binding = { name: string; value: number; how: "position" | "keyword" | "default" };
export type Bound = { ok: true; bindings: Binding[] } | { ok: false; error: string };

export const FARE: { name: string; params: Param[]; body: string[] } = {
  name: "fare",
  params: [{ name: "km" }, { name: "rate", default: 12 }, { name: "minimum", default: 50 }],
  body: ["cost = km * rate", "if cost < minimum:", "    return minimum", "return cost"],
};

/** The definition of fare, as the visual shows it. */
export function fareLines(): string[] {
  const params = FARE.params.map((p) => (p.default === undefined ? p.name : `${p.name}=${p.default}`));
  return [`def ${FARE.name}(${params.join(", ")}):`, ...FARE.body.map((line) => `    ${line}`)];
}

/** A call as it is written. */
export const callText = (fn: string, args: CallArgument[]) =>
  `${fn}(${args.map((a) => (a.keyword ? `${a.keyword}=${a.value}` : String(a.value))).join(", ")})`;

/**
 * How Python matches a call's arguments to the parameters, in the words of
 * the Python Bedrock runs (3.14): positions first, then keywords, then
 * defaults for what is left. A call with one fault each is all the visual
 * shows, so which fault Python reports first never arises.
 */
export function bindArguments(fn: string, params: Param[], args: CallArgument[]): Bound {
  const firstKeyword = args.findIndex((a) => a.keyword !== undefined);
  if (firstKeyword !== -1 && args.slice(firstKeyword).some((a) => a.keyword === undefined))
    return { ok: false, error: "SyntaxError: positional argument follows keyword argument" };
  const positional = args.filter((a) => a.keyword === undefined);
  const keywords = args.filter((a) => a.keyword !== undefined);
  const required = params.filter((p) => p.default === undefined).length;
  if (positional.length > params.length) {
    const takes =
      required === params.length
        ? `takes ${params.length} positional argument${params.length === 1 ? "" : "s"}`
        : `takes from ${required} to ${params.length} positional arguments`;
    return {
      ok: false,
      error: `TypeError: ${fn}() ${takes} but ${positional.length} ${positional.length === 1 ? "was" : "were"} given`,
    };
  }
  const bound = new Map<string, Binding>();
  positional.forEach((a, i) => bound.set(params[i].name, { name: params[i].name, value: a.value, how: "position" }));
  for (const a of keywords) {
    const name = a.keyword!;
    if (!params.some((p) => p.name === name))
      return { ok: false, error: `TypeError: ${fn}() got an unexpected keyword argument '${name}'` };
    if (bound.has(name)) return { ok: false, error: `TypeError: ${fn}() got multiple values for argument '${name}'` };
    bound.set(name, { name, value: a.value, how: "keyword" });
  }
  const missing = params.filter((p) => !bound.has(p.name) && p.default === undefined).map((p) => `'${p.name}'`);
  if (missing.length > 0) {
    const list = missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(", ")} and ${missing.at(-1)}`;
    return {
      ok: false,
      error: `TypeError: ${fn}() missing ${missing.length} required positional argument${missing.length === 1 ? "" : "s"}: ${list}`,
    };
  }
  return {
    ok: true,
    bindings: params.map((p) => bound.get(p.name) ?? { name: p.name, value: p.default!, how: "default" as const }),
  };
}

/** What fare returns for its parameters' values. */
export function fareValue(bindings: Binding[]): number {
  const [km, rate, minimum] = ["km", "rate", "minimum"].map((n) => bindings.find((b) => b.name === n)!.value);
  return Math.max(km * rate, minimum);
}

const pos = (value: number): CallArgument => ({ value });
const kw = (keyword: string, value: number): CallArgument => ({ keyword, value });

/** The calls the visual tries, each right or with one fault. */
export const FARE_CALLS: CallArgument[][] = [
  [pos(10)],
  [pos(3)],
  [pos(10), pos(15)],
  [pos(10), kw("minimum", 200)],
  [kw("rate", 20), kw("km", 4)],
  [pos(4), kw("minimum", 30), kw("rate", 5)],
  [],
  [pos(10), kw("km", 4)],
  [pos(10), pos(15), pos(60), pos(5)],
  [pos(10), kw("speed", 5)],
  [kw("km", 4), pos(20)],
];

// ---------------------------------------------------------------------------
// Recursion

export type RecursiveCall = { kind: "call"; args: number[] } | { kind: "return"; value: number };

const lastValue = (events: RecursiveCall[]) => (events.at(-1) as { value: number }).value;

function factorialCalls(args: number[]): RecursiveCall[] {
  const [n] = args;
  if (n === 0)
    return [
      { kind: "call", args },
      { kind: "return", value: 1 },
    ];
  const inner = factorialCalls([n - 1]);
  return [{ kind: "call", args }, ...inner, { kind: "return", value: n * lastValue(inner) }];
}

function digitSumCalls(args: number[]): RecursiveCall[] {
  const [n] = args;
  if (n < 10)
    return [
      { kind: "call", args },
      { kind: "return", value: n },
    ];
  const inner = digitSumCalls([Math.floor(n / 10)]);
  return [{ kind: "call", args }, ...inner, { kind: "return", value: (n % 10) + lastValue(inner) }];
}

function gcdCalls(args: number[]): RecursiveCall[] {
  const [a, b] = args;
  if (b === 0)
    return [
      { kind: "call", args },
      { kind: "return", value: a },
    ];
  const inner = gcdCalls([b, a % b]);
  return [{ kind: "call", args }, ...inner, { kind: "return", value: lastValue(inner) }];
}

export const RECURSIVE = {
  factorial: {
    params: ["n"],
    body: ["if n == 0:", "    return 1", "return n * factorial(n - 1)"],
    cases: [[0], [1], [2], [3], [4], [5], [6]],
    calls: factorialCalls,
  },
  digit_sum: {
    params: ["n"],
    body: ["if n < 10:", "    return n", "return n % 10 + digit_sum(n // 10)"],
    cases: [[7], [45], [382], [9071], [65536]],
    calls: digitSumCalls,
  },
  gcd: {
    params: ["a", "b"],
    body: ["if b == 0:", "    return a", "return gcd(b, a % b)"],
    cases: [
      [12, 8],
      [35, 14],
      [21, 6],
      [17, 5],
      [144, 89],
    ],
    calls: gcdCalls,
  },
} as const;

export type RecursiveName = keyof typeof RECURSIVE;

export function recursiveLines(name: RecursiveName): string[] {
  const { params, body } = RECURSIVE[name];
  return [`def ${name}(${params.join(", ")}):`, ...body.map((line) => `    ${line}`)];
}

/** The stack after each event: the calls still waiting, outermost first, each with its arguments. */
export function stacks(events: RecursiveCall[]): number[][][] {
  const stack: number[][] = [];
  return events.map((event) => {
    if (event.kind === "call") stack.push(event.args);
    else stack.pop();
    return stack.map((args) => [...args]);
  });
}
