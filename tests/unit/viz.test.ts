import { describe, expect, it } from "vitest";
import {
  comprehend,
  comprehensionText,
  countSteps,
  countsText,
  FILTERS,
  GRID,
  gridRead,
  listText,
  MAPS,
  SENTENCES,
  SHARING,
  type ShareName,
  SLICE_LISTS,
  type SliceListName,
  SOURCES,
  type SourceName,
  sliceCall,
  sliceList,
} from "@/lib/viz/collections";
import {
  CHAINS,
  chainLines,
  INNER,
  type InnerRange,
  LOOPS,
  nestedLines,
  nestedPasses,
  rangeCall,
  rangeValues,
  runChain,
  SKIP_RULES,
  SKIP_TEXTS,
  type SkipRule,
  skipLines,
  skipRun,
  traceLoop,
} from "@/lib/viz/control";
import {
  bindArguments,
  CALLS,
  type CallName,
  callLines,
  callOutput,
  callText,
  FARE,
  FARE_CALLS,
  fareLines,
  fareValue,
  FRAME_PROGRAMS,
  type FrameStep,
  RECURSIVE,
  type RecursiveName,
  recursiveLines,
  RETURNERS,
  type ReturnerName,
  returnLines,
  returnOutput,
  returnedText,
  stacks,
} from "@/lib/viz/functions";
import { CRASHES, FIRST_PROGRAM, TRACE, tracebackParts } from "@/lib/viz/programs";
import {
  arithmetic,
  bool,
  combine,
  convert,
  exactDecimal,
  float,
  floatRepr,
  gcd,
  index,
  int,
  listRepr,
  longDivision,
  METHODS,
  NONE,
  type Operator,
  type PyValue,
  repr,
  roundHalfEven,
  show,
  sliceIndexes,
  splitWords,
  str,
  strRepr,
  title,
  truthy,
  typeName,
} from "@/lib/viz/python";
import {
  AGE_LISTS,
  type AgeListName,
  CATCHES,
  FILE_BLOCKS,
  FILE_NAME,
  fileLines,
  fileRun,
  JSON_VALUES,
  type JsonValueName,
  jsonDumps,
  jsonRoundTrip,
  PARSE_FILES,
  type ParseFileName,
  parseLines,
  parseSteps,
  pyEqual,
  pyRepr,
  READERS,
  type ReaderName,
  SECOND_MODES,
  travel,
  travelLines,
  TRY_TEXTS,
  tryLines,
  tryRun,
} from "@/lib/viz/files";
import {
  BOUND_LOOPS,
  type BoundLoop,
  boundLines,
  boundRun,
  defaultLines,
  defaultRun,
  PROBES,
  type Probe,
  probeLines,
  probeRun,
  STATE_PROGRAMS,
  type StateProgram,
  stateRun,
} from "@/lib/viz/debugging";
import {
  APPROX_ABSES,
  APPROX_EXPECTED,
  APPROX_OFFSETS,
  APPROX_RELS,
  AVERAGE_TESTS,
  AVERAGE_VERSIONS,
  type AverageTest,
  type AverageVersion,
  approxEqual,
  approxRepr,
  averageLines,
  averageReport,
  CART_ORDERS,
  type CartMade,
  cartLines,
  cartRun,
  GRADE_MARKS,
  GRADE_VERSIONS,
  type GradeMark,
  type GradeVersion,
  gradeLines,
  gradeReport,
  LEAP_MUTANTS,
  LEAP_YEARS,
  type LeapMutant,
  type LeapYear,
  leapLines,
  leapReport,
} from "@/lib/viz/testing";
import { hasPython, runPython } from "./support/python";

/**
 * The lessons' visuals work Python out in the browser (lib/viz/python.ts).
 * Each piece is checked here against real Python, so a visual never shows
 * something Python would not.
 */

/** Runs some Python and returns the value of one expression, as JSON. */
function python<T>(code: string, value: string): T {
  const [result] = runPython([{ code, value }]);
  if (!result.value?.ok) throw new Error(result.value?.error ?? "no value");
  return result.value.json as T;
}

const FLOATS = [
  0.1,
  0.2,
  0.30000000000000004,
  0.1 + 0.2,
  1 / 3,
  2 / 3,
  1.5,
  -2.5,
  100,
  123.456,
  1e15,
  1234567890123456,
  1e16,
  12345678901234568,
  1e22,
  1e-4,
  1e-5,
  0.000123,
  5e-324,
  1.7976931348623157e308,
  2 ** 53,
  0.5 ** 30,
  3.14159,
  -0.001,
  7 / 2,
  22 / 7,
  1e100,
  0.15,
  2.675,
  1.005,
];

describe.skipIf(!hasPython)("the visuals' Python, against real Python", () => {
  it("writes floats as repr() does", () => {
    const wanted = python<string[]>(`xs = [${FLOATS.map((x) => `float("${x}")`).join(", ")}]`, "[repr(x) for x in xs]");
    expect(FLOATS.map(floatRepr)).toEqual(wanted);
    expect([floatRepr(0), floatRepr(-0), floatRepr(Infinity), floatRepr(-Infinity), floatRepr(NaN)]).toEqual(
      python<string[]>("", "[repr(0.0), repr(-0.0), repr(float('inf')), repr(float('-inf')), repr(float('nan'))]"),
    );
  });

  it("works out arithmetic on ints, and its errors, as Python does", () => {
    const operators: Operator[] = ["+", "-", "*", "/", "//", "%", "**"];
    const cases: Array<[number, Operator, number]> = [];
    for (const a of [-17, -9, -7, -1, 0, 1, 2, 3, 7, 10, 17, 20]) {
      for (const b of [-5, -3, -2, -1, 0, 1, 2, 3, 4, 5]) {
        for (const op of operators) cases.push([a, op, b]);
      }
    }
    const wanted = python<string[]>(
      `
cases = ${JSON.stringify(cases)}
out = []
for a, op, b in cases:
    try:
        out.append(repr(eval(f"({a}) {op} ({b})")))
    except Exception as error:
        out.append(type(error).__name__ + ": " + str(error))
`,
      "out",
    );
    const got = cases.map(([a, op, b]) => {
      const answer = arithmetic(a, op, b);
      return answer.ok ? show(answer.result) : answer.error;
    });
    expect(got).toEqual(wanted);
  });

  it("writes strings and lists of strings as repr() does", () => {
    const strings = ["hello", "it's", 'say "hi"', `both ' and "`, "tab\there", "line\nbreak", "back\\slash", "", " "];
    expect(strings.map(strRepr)).toEqual(python<string[]>(`xs = ${JSON.stringify(strings)}`, "[repr(x) for x in xs]"));
    expect(listRepr(["a", "it's"])).toBe(python<string>("", "repr(['a', \"it's\"])"));
  });

  it("titles and splits strings as str.title() and str.split() do", () => {
    const strings = [
      "hello world",
      "HELLO wORLD",
      "it's a dog's life",
      "x1y2 z",
      "  spaced   out  ",
      "o'neil-smith",
      "",
    ];
    expect(strings.map(title)).toEqual(python<string[]>(`xs = ${JSON.stringify(strings)}`, "[x.title() for x in xs]"));
    expect(strings.map(splitWords)).toEqual(
      python<string[][]>(`xs = ${JSON.stringify(strings)}`, "[x.split() for x in xs]"),
    );
  });

  it("adds tenths as Python does, and says when the sum is the float typed", () => {
    const pairs = Array.from({ length: 121 }, (_, k) => [Math.floor(k / 11), k % 11] as const);
    const f = (tenths: number) => `float("${tenths / 10}")`;
    expect(pairs.map(([i, j]) => [floatRepr(i / 10 + j / 10), i / 10 + j / 10 === (i + j) / 10])).toEqual(
      python<Array<[string, boolean]>>(
        `pairs = [${pairs.map(([i, j]) => `(${f(i)}, ${f(j)}, ${f(i + j)})`).join(", ")}]`,
        "[[repr(a + b), a + b == c] for a, b, c in pairs]",
      ),
    );
  });

  it("gives the exact value a float holds, as Decimal does", () => {
    const xs = [0.1, 0.2, 0.3, 0.1 + 0.2, 0.5, 1 / 3, 2.675, 1e-7, 123.456, 1e20, -0.1, 5e-324, 0];
    expect(xs.map(exactDecimal)).toEqual(
      python<string[]>(
        `from decimal import Decimal\nxs = [${xs.map((x) => `float("${x}")`).join(", ")}]`,
        "[format(Decimal(x), 'f') for x in xs]",
      ),
    );
  });

  it("finds the digits of a fraction, and where they repeat", () => {
    const pairs: Array<[number, number]> = [];
    for (let d = 1; d <= 30; d += 1) for (const n of [1, 2, 5, d + 1, 3 * d - 1]) pairs.push([n, d]);
    // The first forty digits after the point, worked out in whole numbers by Python.
    const wanted = python<Array<[number, string]>>(
      `pairs = ${JSON.stringify(pairs)}`,
      "[[n // d, str((n % d) * 10**40 // d).zfill(40)] for n, d in pairs]",
    );
    const got = pairs.map(([n, d]) => {
      const { whole, fixed, repeating } = longDivision(n, d);
      const digits = (fixed + repeating.repeat(40)).padEnd(40, "0").slice(0, 40);
      return [whole, digits];
    });
    expect(got).toEqual(wanted);
    expect(longDivision(1, 7)).toMatchObject({ fixed: "", repeating: "142857" });
    expect(longDivision(1, 6)).toMatchObject({ fixed: "1", repeating: "6" });
    expect(longDivision(3, 8)).toMatchObject({ fixed: "375", repeating: "" });
  });

  it("finds the greatest common divisor as math.gcd does", () => {
    const pairs: Array<[number, number]> = [
      [12, 18],
      [17, 5],
      [0, 9],
      [-24, 36],
      [100, 75],
      [7, 0],
    ];
    expect(pairs.map(([a, b]) => gcd(a, b))).toEqual(
      python<number[]>(`import math\npairs = ${JSON.stringify(pairs)}`, "[math.gcd(a, b) for a, b in pairs]"),
    );
  });

  it("gives each value's repr, type and truth as Python does", () => {
    const values: PyValue[] = [
      int(0),
      int(7),
      int(-1),
      float(0),
      float(0.5),
      str(""),
      str(" "),
      str("0"),
      str("False"),
      NONE,
      bool(true),
      bool(false),
    ];
    const literals = values.map(repr).join(", ");
    expect(values.map((v) => [repr(v), typeName(v), truthy(v)])).toEqual(
      python<Array<[string, string, boolean]>>(
        `xs = [${literals}]`,
        "[[repr(x), type(x).__name__, bool(x)] for x in xs]",
      ),
    );
  });

  it("converts and combines text and numbers as Python does, errors and all", () => {
    // The values the lesson on text offers, and a few that are harder.
    const values: PyValue[] = [str("7"), int(7), str("2.5"), float(2.5), str("hi"), str(" 12 "), int(-3), float(-3.99)];
    const conversions = ["as is", "int", "float", "str"] as const;
    const operands: Array<{ code: string; outcome: ReturnType<typeof convert> }> = [];
    for (const v of values) {
      for (const to of conversions) {
        operands.push({
          code: to === "as is" ? repr(v) : `${to}(${repr(v)})`,
          outcome: to === "as is" ? { ok: true, value: v } : convert(v, to),
        });
      }
    }
    const cases: string[] = [];
    const got: string[] = [];
    const say = (o: ReturnType<typeof convert>) => (o.ok ? repr(o.value) : o.error);
    for (const a of operands) {
      cases.push(a.code);
      got.push(say(a.outcome));
      for (const op of ["+", "*"] as const) {
        for (const b of operands) {
          cases.push(`${a.code} ${op} ${b.code}`);
          got.push(
            a.outcome.ok && b.outcome.ok
              ? say(combine(a.outcome.value, op, b.outcome.value))
              : say(a.outcome.ok ? b.outcome : a.outcome),
          );
        }
      }
    }
    const wanted = python<string[]>(
      `
cases = ${JSON.stringify(cases)}
out = []
for case in cases:
    try:
        out.append(repr(eval(case)))
    except Exception as error:
        out.append(type(error).__name__ + ": " + str(error))
`,
      "out",
    );
    expect(got).toEqual(wanted);
    const none = [convert(NONE, "int"), convert(NONE, "float")].map(say);
    expect(none).toEqual(
      python<string[]>(
        `
out = []
for to in (int, float):
    try:
        to(None)
    except Exception as error:
        out.append(type(error).__name__ + ": " + str(error))
`,
        "out",
      ),
    );
  });

  it("indexes and slices strings as Python does", () => {
    const word = "bedrock";
    const indexes = Array.from({ length: 19 }, (_, i) => i - 9);
    const sliceEnds = [null, -9, -7, -3, -1, 0, 1, 3, 6, 7, 9];
    const cases: string[] = [];
    const got: string[] = [];
    for (const i of indexes) {
      cases.push(`s[${i}]`);
      const o = index(word, i);
      got.push(o.ok ? repr(o.value) : o.error);
    }
    for (const start of sliceEnds) {
      for (const stop of sliceEnds) {
        for (const step of [1, 2, 3, -1, -2]) {
          cases.push(`s[${start ?? ""}:${stop ?? ""}:${step}]`);
          got.push(
            strRepr(
              sliceIndexes(word.length, start, stop, step)
                .map((at) => word[at])
                .join(""),
            ),
          );
        }
      }
    }
    const wanted = python<string[]>(
      `
s = ${JSON.stringify(word)}
out = []
for case in ${JSON.stringify(cases)}:
    try:
        out.append(repr(eval(case)))
    except Exception as error:
        out.append(type(error).__name__ + ": " + str(error))
`,
      "out",
    );
    expect(got).toEqual(wanted);
    expect(() => sliceIndexes(7, null, null, 0)).toThrow("ValueError: slice step cannot be zero");
  });

  it("rounds, truncates, floors and ceils as round, int and math do", () => {
    const xs = Array.from({ length: 41 }, (_, i) => (i - 20) / 4);
    const got = xs.map((x) => [
      floatRepr(Math.abs(x)),
      roundHalfEven(x),
      Math.trunc(x) + 0,
      Math.floor(x),
      Math.ceil(x) + 0,
    ]);
    expect(got).toEqual(
      python<Array<[string, number, number, number, number]>>(
        `import math\nxs = [${xs.map((x) => `float("${x}")`).join(", ")}]`,
        "[[repr(abs(x)), round(x), int(x), math.floor(x), math.ceil(x)] for x in xs]",
      ),
    );
  });

  it("runs the string methods as Python does", () => {
    const strings = ["  Hello World  ", "ada lovelace", "data.CSV", "banana", "2024", "a-b-c", ""];
    const calls: Array<[string, (s: string) => PyValue]> = [
      ["strip()", METHODS.strip],
      ["lower()", METHODS.lower],
      ["upper()", METHODS.upper],
      ["title()", METHODS.title],
      ['replace(" ", "_")', (s) => METHODS.replace(s, " ", "_")],
      ['replace("a", "")', (s) => METHODS.replace(s, "a", "")],
      ['count("a")', (s) => METHODS.count(s, "a")],
      ['count("an")', (s) => METHODS.count(s, "an")],
      ['find("o")', (s) => METHODS.find(s, "o")],
      ['startswith("d")', (s) => METHODS.startswith(s, "d")],
      ['endswith(".csv")', (s) => METHODS.endswith(s, ".csv")],
      ["isdigit()", METHODS.isdigit],
    ];
    const got = strings.flatMap((s) => calls.map(([, call]) => repr(call(s))));
    expect(got).toEqual(
      python<string[]>(
        `xs = ${JSON.stringify(strings)}\ncalls = ${JSON.stringify(calls.map(([code]) => code))}`,
        "[repr(eval('x.' + c, {'x': x})) for x in xs for c in calls]",
      ),
    );
  });

  it("steps through the first program printing what Python prints", () => {
    const results = runPython(
      FIRST_PROGRAM.map((_, k) => ({
        code: FIRST_PROGRAM.slice(0, k + 1)
          .map((l) => l.code)
          .join("\n"),
      })),
    );
    const wanted = FIRST_PROGRAM.map((_, k) =>
      FIRST_PROGRAM.slice(0, k + 1)
        .map((l) => l.prints ?? "")
        .join(""),
    );
    expect(results.map((r) => r.printed)).toEqual(wanted);
    expect(FIRST_PROGRAM.every((l) => (l.code.startsWith("#") ? l.prints === undefined : true))).toBe(true);
  });

  it("traces names as Python sets them", () => {
    const names = "{k: repr(v) for k, v in dict(globals()).items() if not k.startswith('_')}";
    const results = runPython(
      TRACE.map((_, k) => ({
        code: TRACE.slice(0, k + 1)
          .map((l) => l.code)
          .join("\n"),
        value: names,
      })),
    );
    for (const [k, line] of TRACE.entries()) {
      const result = results[k];
      expect(result.value).toEqual({ ok: true, json: Object.fromEntries(line.names) });
      expect(result.printed).toBe(
        TRACE.slice(0, k + 1)
          .map((l) => l.prints ?? "")
          .join(""),
      );
    }
    // Each step of the working has the value the right side has just before its line runs.
    const working = TRACE.flatMap((line, k) =>
      (line.working ?? []).map((step) => ({
        code: TRACE.slice(0, k)
          .map((l) => l.code)
          .join("\n"),
        value: `repr(${step})`,
        wanted: line.working!.at(-1),
      })),
    );
    const worked = runPython(working.map(({ code, value }) => ({ code, value })));
    expect(worked.map((r) => r.value)).toEqual(working.map(({ wanted }) => ({ ok: true, json: wanted })));
  });

  it("shows the tracebacks Bedrock shows", () => {
    const results = runPython(CRASHES.map(({ code, file }) => ({ code, file })));
    expect(
      results.map((r) => ({ printed: r.printed, line: r.report.error?.line, traceback: r.report.error?.traceback })),
    ).toEqual(CRASHES.map(({ printed, line, traceback }) => ({ printed, line, traceback })));
    expect(results.map((r) => r.report.error?.type)).toEqual(CRASHES.map((c) => c.error));
    for (const crash of CRASHES) {
      const parts = tracebackParts(crash.traceback);
      expect(parts[0].part).toBe("header");
      expect(parts.at(-1)).toEqual({ text: expect.stringMatching(new RegExp(`^${crash.error}: `)), part: "error" });
      expect(parts.filter((p) => p.part === "where")).toHaveLength(1);
    }
  });

  it("runs the branch of a chain that Python runs, at every mark", () => {
    const jobs = Object.values(CHAINS).flatMap((chain) =>
      Array.from({ length: 101 }, (_, mark) => ({
        chain,
        mark,
        code: [`mark = ${mark}`, ...chainLines(chain)].join("\n"),
      })),
    );
    const results = runPython(jobs.map(({ code }) => ({ code })));
    for (const [k, { chain, mark }] of jobs.entries()) {
      const { checked, taken } = runChain(chain, mark);
      expect(results[k].printed, `mark ${mark}`).toBe(`${chain[taken].prints}\n`);
      // Every condition before the branch taken was checked and false; none after it was reached.
      expect(checked.slice(0, taken).every((c) => c === false)).toBe(true);
      expect(checked.slice(taken + 1).every((c) => c === null)).toBe(true);
      expect(checked[taken]).toBe(chain[taken].keyword === "else" ? null : true);
    }
  });

  it("traces each while loop pass by pass as Python runs it", () => {
    const starts: Record<keyof typeof LOOPS, number[]> = {
      "Digit sum": [1, 5, 9, 10, 19, 99, 100, 505, 1000, 4072, 9999],
      Halving: [...Array.from({ length: 40 }, (_, k) => k + 1), 100, 999, 1000],
      "Three or half": Array.from({ length: 20 }, (_, k) => k + 1),
    };
    const jobs = Object.entries(LOOPS).flatMap(([name, program]) =>
      starts[name as keyof typeof LOOPS].map((start) => {
        const code = program.code(start);
        const at = code.findIndex((l) => l.startsWith("while "));
        const record = `_rows.append([${program.names.join(", ")}])`;
        const instrumented = [
          "_rows = []",
          ...code.slice(0, at + 1),
          `    ${record}`,
          ...code.slice(at + 1, -1),
          record,
          code.at(-1)!,
        ];
        expect(code[at]).toBe(`while ${program.condition}:`);
        return { program, start, plain: code.join("\n"), instrumented: instrumented.join("\n") };
      }),
    );
    const plain = runPython(jobs.map(({ plain }) => ({ code: plain })));
    const traced = runPython(jobs.map(({ instrumented }) => ({ code: instrumented, value: "_rows" })));
    for (const [k, { program, start }] of jobs.entries()) {
      const { rows, printed } = traceLoop(program, start);
      expect(plain[k].printed, `start ${start}`).toBe(printed);
      expect(traced[k].value, `start ${start}`).toEqual({ ok: true, json: rows });
    }
  });

  it("gives the numbers range() gives, and writes the call as Python would", () => {
    const steps = [-3, -2, -1, 1, 2, 3, 5];
    const grid: Array<[number, number, number]> = [];
    for (let a = -10; a <= 20; a++) for (let b = -10; b <= 20; b++) for (const s of steps) grid.push([a, b, s]);
    const wanted = python<number[][]>(`grid = ${JSON.stringify(grid)}`, "[list(range(a, b, s)) for a, b, s in grid]");
    expect(grid.map(([a, b, s]) => rangeValues(a, b, s))).toEqual(wanted);
    const calls = grid.map(([a, b, s]) => rangeCall(a, b, s));
    const same = python<boolean[]>(
      `grid = ${JSON.stringify(grid)}\ncalls = ${JSON.stringify(calls)}`,
      "[eval(c) == range(a, b, s) for c, (a, b, s) in zip(calls, grid)]",
    );
    expect(same.every(Boolean)).toBe(true);
  });

  it("lets through what break and continue let through", () => {
    const cases = (Object.keys(SKIP_RULES) as SkipRule[]).flatMap((rule) => SKIP_TEXTS.map((text) => ({ rule, text })));
    const printed = runPython(cases.map(({ rule, text }) => ({ code: skipLines(rule, text).join("\n") })));
    const tests = runPython(
      cases.map(({ rule, text }) => ({
        code: `text = ${JSON.stringify(text)}`,
        value: `[bool(${SKIP_RULES[rule].test}) for ch in text]`,
      })),
    );
    for (const [k, { rule, text }] of cases.entries()) {
      const { fates, kept } = skipRun(rule, text);
      expect(printed[k].printed, `${rule} on ${text}`).toBe(`${kept}\n`);
      const hits = (tests[k].value as { ok: true; json: boolean[] }).json;
      const first = hits.indexOf(true);
      const expected = hits.map((hit, i) =>
        SKIP_RULES[rule].word === "continue"
          ? hit
            ? "skipped"
            : "kept"
          : first === -1 || i < first
            ? "kept"
            : i === first
              ? "stopped"
              : "never reached",
      );
      expect(fates, `${rule} on ${text}`).toEqual(expected);
      // Every rule meets something in every text, so each shows what it does.
      expect(first).toBeGreaterThanOrEqual(0);
    }
  });

  it("makes the passes a nested loop makes, and counts them by its formula", () => {
    const cases = (Object.keys(INNER) as InnerRange[]).flatMap((inner) =>
      Array.from({ length: 8 }, (_, k) => ({ inner, n: k + 1 })),
    );
    const printed = runPython(cases.map(({ inner, n }) => ({ code: nestedLines(n, inner).join("\n") })));
    const pairs = runPython(
      cases.map(({ inner, n }) => ({ code: `n = ${n}`, value: `[[i, j] for i in range(n) for j in ${inner}]` })),
    );
    for (const [k, { inner, n }] of cases.entries()) {
      const passes = nestedPasses(n, inner);
      expect(pairs[k].value, `${inner} with n = ${n}`).toEqual({ ok: true, json: passes });
      expect(printed[k].printed).toBe(`${passes.length}\n`);
      expect(INNER[inner].count(n)).toBe(passes.length);
    }
  });
});

/** Every combination of one value from each list. */
const combinations = <T>(lists: readonly (readonly T[])[]): T[][] =>
  lists.reduce<T[][]>((acc, list) => acc.flatMap((head) => list.map((v) => [...head, v])), [[]]);

/** Runs a Python driver that prints one line of JSON, and reads it. */
const driven = <T>(codes: string[]): T[] =>
  runPython(codes.map((code) => ({ code }))).map((r, k) => {
    if (r.report.status !== "ok") throw new Error(`${codes[k]}\n${JSON.stringify(r.report.error)}`);
    return JSON.parse(r.printed) as T;
  });

describe.skipIf(!hasPython)("the functions visuals, against real Python", () => {
  it("prints what a call prints, and nothing when the function is never called", () => {
    const cases = (Object.keys(CALLS) as CallName[]).flatMap((name) =>
      combinations(CALLS[name].values as readonly (readonly (string | number)[])[]).flatMap((args) => [
        { name, args, called: true },
        { name, args, called: false },
      ]),
    );
    const results = runPython(
      cases.map(({ name, args, called }) => ({ code: callLines(name, args, called).join("\n") })),
    );
    for (const [k, { name, args, called }] of cases.entries()) {
      expect(results[k].report.status, `${name}(${args})`).toBe("ok");
      expect(results[k].printed, `${name}(${args})`).toBe(callOutput(name, args, called));
    }
  });

  it("runs the lines a function runs, and returns from the line it returns from", () => {
    const cases = (Object.keys(RETURNERS) as ReturnerName[]).flatMap((name) =>
      RETURNERS[name].values.map((arg) => ({ name, arg })),
    );
    type Run = { ran: number[]; passes: number; at: number; value: string | number | null; printed: string };
    const runs = driven<Run>(
      cases.map(({ name, arg }) =>
        [
          "import contextlib, io, json, sys",
          `source = ${JSON.stringify(returnLines(name, arg).join("\n"))}`,
          "ran, info = [], {}",
          "def tracer(frame, event, arg):",
          '    if frame.f_code.co_filename != "prog.py":',
          "        return None",
          `    if frame.f_code.co_name == "${name}":`,
          '        if event == "line":',
          "            ran.append(frame.f_lineno - 2)",
          '        if event == "return":',
          '            info["at"], info["value"] = frame.f_lineno - 2, arg',
          "    return tracer",
          "buffer = io.StringIO()",
          "with contextlib.redirect_stdout(buffer):",
          "    sys.settrace(tracer)",
          '    exec(compile(source, "prog.py", "exec"), {})',
          "    sys.settrace(None)",
          'print(json.dumps({"ran": sorted(set(ran)), "passes": ran.count(1), "at": info["at"], "value": info["value"], "printed": buffer.getvalue()}))',
        ].join("\n"),
      ),
    );
    for (const [k, { name, arg }] of cases.entries()) {
      const trace = RETURNERS[name].trace(arg);
      const run = runs[k];
      const label = `${name}(${arg})`;
      expect(run.ran, label).toEqual(trace.ran);
      if (trace.returnedAt === null) expect(run.value, label).toBeNull();
      else expect(run.at, label).toBe(trace.returnedAt);
      expect(run.value === null ? "None" : String(run.value), label).toBe(returnedText(trace.returned));
      if (name === "first_factor") expect(run.passes, label).toBe(trace.passes);
      expect(run.printed, label).toBe(returnOutput(name, arg));
    }
  });

  it("shows the frames Python makes, line by line, and what each call returns", () => {
    const names = Object.keys(FRAME_PROGRAMS) as (keyof typeof FRAME_PROGRAMS)[];
    const runs = driven<FrameStep[]>(
      names.map((name) =>
        [
          "import contextlib, io, json, sys",
          `source = ${JSON.stringify(FRAME_PROGRAMS[name].code.join("\n"))}`,
          "steps, buffer, space = [], io.StringIO(), {}",
          "def show(v):",
          '    return "function" if callable(v) else repr(v)',
          "def frames_of(frame):",
          "    out = []",
          '    while frame is not None and frame.f_code.co_filename == "prog.py":',
          '        if frame.f_code.co_name == "<module>":',
          '            out.append({"name": "global", "names": [[k, show(v)] for k, v in frame.f_globals.items() if not k.startswith("__")]})',
          "        else:",
          '            out.append({"name": frame.f_code.co_name, "names": [[k, show(v)] for k, v in frame.f_locals.items()]})',
          "        frame = frame.f_back",
          "    return out[::-1]",
          "def tracer(frame, event, arg):",
          '    if frame.f_code.co_filename != "prog.py":',
          "        return None",
          '    if event == "line":',
          '        steps.append({"line": frame.f_lineno - 1, "frames": frames_of(frame), "printed": buffer.getvalue()})',
          '    elif event == "return" and frame.f_code.co_name != "<module>":',
          '        steps.append({"line": frame.f_lineno - 1, "returns": show(arg), "frames": frames_of(frame), "printed": buffer.getvalue()})',
          "    return tracer",
          "with contextlib.redirect_stdout(buffer):",
          "    sys.settrace(tracer)",
          '    exec(compile(source, "prog.py", "exec"), space)',
          "    sys.settrace(None)",
          'steps.append({"line": None, "frames": [{"name": "global", "names": [[k, show(v)] for k, v in space.items() if not k.startswith("__")]}], "printed": buffer.getvalue()})',
          "print(json.dumps(steps))",
        ].join("\n"),
      ),
    );
    for (const [k, name] of names.entries()) expect(FRAME_PROGRAMS[name].steps, name).toEqual(runs[k]);
  });

  it("matches arguments to parameters as Python does, or stops with Python's own error", () => {
    const definition = fareLines().join("\n");
    const results = driven<{ ok: boolean; value?: number; error?: string }>(
      FARE_CALLS.map((args) =>
        [
          "import json",
          definition,
          `call = ${JSON.stringify(callText(FARE.name, args))}`,
          "try:",
          '    code = compile(call, "main.py", "eval")',
          "except SyntaxError as error:",
          '    print(json.dumps({"ok": False, "error": "SyntaxError: " + error.msg}))',
          "else:",
          "    try:",
          '        print(json.dumps({"ok": True, "value": eval(code)}))',
          "    except Exception as error:",
          '        print(json.dumps({"ok": False, "error": type(error).__name__ + ": " + str(error)}))',
        ].join("\n"),
      ),
    );
    for (const [k, args] of FARE_CALLS.entries()) {
      const bound = bindArguments(FARE.name, FARE.params, args);
      const label = callText(FARE.name, args);
      if (bound.ok) expect(results[k], label).toEqual({ ok: true, value: fareValue(bound.bindings) });
      else expect(results[k], label).toEqual({ ok: false, error: bound.error });
    }
    // The calls show every way a call can go wrong, and calls that work.
    const errors = FARE_CALLS.map((args) => bindArguments(FARE.name, FARE.params, args)).filter((b) => !b.ok);
    expect(errors.length).toBe(5);
  });

  it("makes the calls a recursive function makes, and returns what Python returns", () => {
    const cases = (Object.keys(RECURSIVE) as RecursiveName[]).flatMap((name) =>
      RECURSIVE[name].cases.map((args) => ({ name, args: [...args] })),
    );
    type Event = ["call", number[]] | ["return", number];
    const runs = driven<Event[]>(
      cases.map(({ name, args }) =>
        [
          "import json, sys",
          recursiveLines(name).join("\n"),
          "events = []",
          "def watch(frame, event, arg):",
          `    if frame.f_code.co_name == "${name}":`,
          '        if event == "call":',
          `            events.append(["call", [frame.f_locals[p] for p in ${JSON.stringify(RECURSIVE[name].params)}]])`,
          '        elif event == "return":',
          '            events.append(["return", arg])',
          "sys.setprofile(watch)",
          `${name}(${args.join(", ")})`,
          "sys.setprofile(None)",
          "print(json.dumps(events))",
        ].join("\n"),
      ),
    );
    for (const [k, { name, args }] of cases.entries()) {
      const events = RECURSIVE[name].calls(args);
      expect(
        events.map((e) => (e.kind === "call" ? ["call", e.args] : ["return", e.value])),
        `${name}(${args})`,
      ).toEqual(runs[k]);
      // The stack grows with each call and is empty once the first call returns.
      const after = stacks(events);
      expect(after.at(-1), `${name}(${args})`).toEqual([]);
      expect(Math.max(...after.map((s) => s.length)), `${name}(${args})`).toBe(events.length / 2);
    }
  });
});

describe.skipIf(!hasPython)("the lists and dictionaries visuals, against real Python", () => {
  it("slices a list as Python does, and writes the slice and its result as Python would", () => {
    const ends = [null, ...Array.from({ length: 17 }, (_, k) => k - 8)];
    const steps = [-3, -2, -1, 1, 2, 3];
    const cases = (Object.keys(SLICE_LISTS) as SliceListName[]).flatMap((name) =>
      ends.flatMap((start) => ends.flatMap((stop) => steps.map((step) => ({ name, start, stop, step })))),
    );
    const lists = Object.entries(SLICE_LISTS)
      .map(([name, xs]) => `${name} = ${listText(xs)}`)
      .join("\n");
    const results = python<string[]>(
      lists,
      `[repr(eval(call)) for call in ${JSON.stringify(cases.map((c) => sliceCall(c.name, c.start, c.stop, c.step)))}]`,
    );
    for (const [k, { name, start, stop, step }] of cases.entries()) {
      const { taken, result } = sliceList(SLICE_LISTS[name], start, stop, step);
      const label = sliceCall(name, start, stop, step);
      expect(listText(result), label).toBe(results[k]);
      expect(
        taken.map((i) => SLICE_LISTS[name][i]),
        label,
      ).toEqual(result);
    }
  });

  it("shows which names share a list, line by line, as Python's own objects do", () => {
    const names = Object.keys(SHARING) as ShareName[];
    const runs = driven<unknown[]>(
      names.map((name) =>
        [
          "import contextlib, io, json, sys",
          `source = ${JSON.stringify(SHARING[name].lines.join("\n"))}`,
          "steps, pending, seen, buffer, space = [], {}, [], io.StringIO(), {}",
          "def snapshot(frame, line):",
          "    bound = [(k, v) for k, v in space.items() if isinstance(v, list)]",
          '    if frame.f_code.co_name != "<module>":',
          "        bound += [(k, v) for k, v in frame.f_locals.items() if isinstance(v, list)]",
          "    for _, v in bound:",
          "        if not any(v is x for x in seen):",
          "            seen.append(v)",
          "    alive = [x for x in seen if any(v is x for _, v in bound)]",
          "    number = lambda v: next(i for i, x in enumerate(alive) if x is v)",
          '    where = "program" if frame.f_code.co_name == "<module>" else "call"',
          '    return {"line": line, "where": where, "names": [{"name": k, "list": number(v)} for k, v in bound], "lists": [list(x) for x in alive], "printed": buffer.getvalue()}',
          "def tracer(frame, event, arg):",
          '    if frame.f_code.co_filename != "prog.py":',
          "        return None",
          '    if event in ("line", "return") and id(frame) in pending:',
          "        steps.append(snapshot(frame, pending.pop(id(frame))))",
          '    if event == "line":',
          "        pending[id(frame)] = frame.f_lineno - 1",
          "    return tracer",
          "with contextlib.redirect_stdout(buffer):",
          "    sys.settrace(tracer)",
          '    exec(compile(source, "prog.py", "exec"), space)',
          "    sys.settrace(None)",
          "print(json.dumps(steps))",
        ].join("\n"),
      ),
    );
    for (const [k, name] of names.entries()) expect(SHARING[name].steps, name).toEqual(runs[k]);
  });

  it("makes the list a comprehension makes, keeping and changing the items Python does", () => {
    const cases = (Object.keys(SOURCES) as SourceName[]).flatMap((source) =>
      Object.keys(MAPS[source]).flatMap((map) =>
        Object.keys(FILTERS[source]).map((filter) => ({ source, map, filter })),
      ),
    );
    const sources = Object.values(SOURCES)
      .map(({ name, items }) => `${name} = ${listText(items)}`)
      .join("\n");
    type Seen = { result: string; rows: { kept: boolean; value: string | null }[] };
    const results = python<Seen[]>(
      sources,
      `[{"result": repr(eval(text)), "rows": [{"kept": eval(test, {var: item}) if test else True, "value": repr(eval(fn, {var: item})) if (eval(test, {var: item}) if test else True) else None} for item in eval(name)]} for text, name, var, fn, test in ${JSON.stringify(
        cases.map(({ source, map, filter }) => [
          comprehensionText(source, map, filter),
          SOURCES[source].name,
          SOURCES[source].variable,
          map,
          filter,
        ]),
      )}]`,
    );
    for (const [k, { source, map, filter }] of cases.entries()) {
      const made = comprehend(source, map, filter);
      const label = comprehensionText(source, map, filter);
      expect(listText(made.result), label).toBe(results[k].result);
      expect(
        made.rows.map((r) => ({ kept: r.kept, value: r.value === null ? null : listText([r.value]).slice(1, -1) })),
        label,
      ).toEqual(results[k].rows);
    }
  });

  it("counts words into a dictionary in the order Python adds its keys, and prints it as Python does", () => {
    const sentences = Object.values(SENTENCES);
    type Step = { word: string; added: boolean; counts: [string, number][]; printed: string };
    const results = python<Step[][]>(
      "def steps(sentence):\n    counts, out = {}, []\n    for word in sentence.split():\n        added = word not in counts\n        counts[word] = counts.get(word, 0) + 1\n        out.append({'word': word, 'added': added, 'counts': list(counts.items()), 'printed': str(counts)})\n    return out",
      `[steps(s) for s in ${JSON.stringify(sentences)}]`,
    );
    for (const [k, sentence] of sentences.entries()) {
      const steps = countSteps(sentence);
      expect(
        steps.map((s) => ({ word: s.word, added: s.added, counts: s.counts, printed: countsText(s.counts) })),
        sentence,
      ).toEqual(results[k]);
    }
  });

  it("reads a row, a cell, a column and a row's sum from a table as Python does", () => {
    const cases = Array.from({ length: GRID.length * 2 }, (_, i) => i - GRID.length).flatMap((r) =>
      Array.from({ length: GRID[0].length * 2 }, (_, j) => j - GRID[0].length).map((c) => [r, c]),
    );
    type Read = { row: number[]; cell: number; column: number[]; rowSum: number; ri: number; ci: number };
    const results = python<Read[]>(
      `grid = ${JSON.stringify(GRID)}`,
      `[{"row": grid[r], "cell": grid[r][c], "column": [row[c] for row in grid], "rowSum": sum(grid[r]), "ri": range(len(grid))[r], "ci": range(len(grid[0]))[c]} for r, c in ${JSON.stringify(cases)}]`,
    );
    for (const [k, [r, c]] of cases.entries()) expect(gridRead(r, c), `grid[${r}][${c}]`).toEqual(results[k]);
  });
});

describe.skipIf(!hasPython)("the files and errors visuals, against real Python", () => {
  it("shows what the file holds after each block, and what reading it back prints", () => {
    const cases = SECOND_MODES.flatMap((mode) =>
      (Object.keys(READERS) as ReaderName[]).map((reader) => ({ mode, reader })),
    );
    const runs = driven<{ after: (string | null)[]; printed: string }>(
      cases.map(({ mode, reader }) =>
        [
          "import contextlib, io, json, os",
          `lines = ${JSON.stringify(fileLines(mode, reader))}`,
          `blocks = ${JSON.stringify(FILE_BLOCKS)}`,
          `name = ${JSON.stringify(FILE_NAME)}`,
          "after, buffer = [open(name).read() if os.path.exists(name) else None], io.StringIO()",
          "for block in blocks:",
          "    with contextlib.redirect_stdout(buffer):",
          '        exec("\\n".join(lines[i] for i in block), {})',
          "    after.append(open(name).read())",
          'print(json.dumps({"after": after, "printed": buffer.getvalue()}))',
        ].join("\n"),
      ),
    );
    for (const [k, { mode, reader }] of cases.entries()) {
      const run = fileRun(mode, reader);
      expect(run.after, `${mode} ${reader}`).toEqual(runs[k].after);
      expect(`${run.printed}\n`, `${mode} ${reader}`).toBe(runs[k].printed);
    }
  });

  it("runs the lines of a try statement that Python runs, and prints what it prints", () => {
    const cases = TRY_TEXTS.flatMap((text) => [true, false].map((catchZero) => ({ text, catchZero })));
    const runs = driven<{ ran: number[]; printed: string; error: string | null }>(
      cases.map(({ text, catchZero }) =>
        [
          "import contextlib, io, json, sys",
          `source = ${JSON.stringify(tryLines(text, catchZero).join("\n"))}`,
          "ran, buffer, error = [], io.StringIO(), None",
          "def tracer(frame, event, arg):",
          '    if frame.f_code.co_filename != "prog.py":',
          "        return None",
          '    if event == "line":',
          "        ran.append(frame.f_lineno - 1)",
          "    return tracer",
          "with contextlib.redirect_stdout(buffer):",
          "    sys.settrace(tracer)",
          "    try:",
          '        exec(compile(source, "prog.py", "exec"), {})',
          "    except Exception as e:",
          '        error = f"{type(e).__name__}: {e}"',
          "    finally:",
          "        sys.settrace(None)",
          'print(json.dumps({"ran": ran, "printed": buffer.getvalue(), "error": error}))',
        ].join("\n"),
      ),
    );
    for (const [k, { text, catchZero }] of cases.entries())
      expect(tryRun(text, catchZero), `${text} ${catchZero}`).toEqual(runs[k]);
  });

  it("lets a raised error travel up the calls until a try catches it, as Python does", () => {
    const cases = CATCHES.flatMap((place) =>
      (Object.keys(AGE_LISTS) as AgeListName[]).map((list) => ({ place, list })),
    );
    const runs = runPython(cases.map(({ place, list }) => ({ code: travelLines(place, list).join("\n") + "\n" })));
    for (const [k, { place, list }] of cases.entries()) {
      const { printed, error } = travel(place, list);
      const { report } = runs[k];
      expect(runs[k].printed, `${place} ${list}`).toBe(printed);
      expect(report.error ? `${report.error.type}: ${report.error.message}` : null, `${place} ${list}`).toBe(error);
    }
  });

  it("parses each line of a file as Python does, keeping the good records and counting the bad", () => {
    const names = Object.keys(PARSE_FILES) as ParseFileName[];
    const runs = driven<{ steps: { fields: string[]; error: string | null }[]; printed: string }>(
      names.map((name) =>
        [
          "import contextlib, io, json",
          `name, text = ${JSON.stringify(name)}, ${JSON.stringify(PARSE_FILES[name])}`,
          'with open(name, "w") as f:',
          "    f.write(text)",
          "steps = []",
          "for line in text.splitlines()[1:]:",
          "    try:",
          '        a, b = line.split(",")',
          "        int(b)",
          "        steps.append(None)",
          "    except ValueError as e:",
          '        steps.append(f"ValueError: {e}")',
          "buffer = io.StringIO()",
          "with contextlib.redirect_stdout(buffer):",
          `    exec(${JSON.stringify(parseLines(name).join("\n"))}, {})`,
          'print(json.dumps({"steps": [{"fields": l.split(","), "error": e} for l, e in zip(text.splitlines()[1:], steps)], "printed": buffer.getvalue()}))',
        ].join("\n"),
      ),
    );
    for (const [k, name] of names.entries()) {
      const { steps, printed } = parseSteps(name);
      expect(printed, name).toBe(runs[k].printed);
      expect(
        steps.map(({ fields, error }) => ({ fields, error })),
        name,
      ).toEqual(runs[k].steps);
      expect(parseLines(name).join("\n"), name).toContain(`open("${name}")`);
    }
  });

  it("writes each value as json.dumps does, and brings it back as json.loads does", () => {
    const names = Object.keys(JSON_VALUES) as JsonValueName[];
    const results = python<{ repr: string; dumps: string; indented: string; back: string; same: boolean }[]>(
      "import json",
      `[{"repr": repr(v), "dumps": json.dumps(v), "indented": json.dumps(v, indent=2), "back": repr(json.loads(json.dumps(v))), "same": json.loads(json.dumps(v)) == v} for v in [${names.map((n) => pyRepr(JSON_VALUES[n])).join(", ")}]]`,
    );
    for (const [k, name] of names.entries()) {
      const value = JSON_VALUES[name];
      const back = jsonRoundTrip(value);
      expect(
        {
          repr: pyRepr(value),
          dumps: jsonDumps(value),
          indented: jsonDumps(value, 2),
          back: pyRepr(back),
          same: pyEqual(back, value),
        },
        name,
      ).toEqual(results[k]);
    }
  });
});

describe.skipIf(!hasPython)("the debugging visuals, against real Python", () => {
  it("stops at each line Python reaches, with the names Python holds there", () => {
    const names = Object.keys(STATE_PROGRAMS) as StateProgram[];
    const runs = driven<{ line: number; where: string; names: [string, string][] }[]>(
      names.map((name) =>
        [
          "import contextlib, io, json, sys",
          `source = ${JSON.stringify(STATE_PROGRAMS[name].join("\n"))}`,
          "reached = []",
          "def tracer(frame, event, arg):",
          '    if frame.f_code.co_filename != "prog.py":',
          "        return None",
          '    if event == "line":',
          "        names = [[k, repr(v)] for k, v in frame.f_locals.items() if not k.startswith('__') and not callable(v)]",
          '        reached.append({"line": frame.f_lineno, "where": frame.f_code.co_name, "names": names})',
          "    return tracer",
          "with contextlib.redirect_stdout(io.StringIO()):",
          "    sys.settrace(tracer)",
          "    try:",
          '        exec(compile(source, "prog.py", "exec"), {"__name__": "__main__"})',
          "    finally:",
          "        sys.settrace(None)",
          "print(json.dumps(reached))",
        ].join("\n"),
      ),
    );
    for (const [k, name] of names.entries()) expect(stateRun(name), name).toEqual(runs[k]);
  });

  it("visits the indexes a loop's range gives, and stops with Python's error past the end", () => {
    const loops = Object.keys(BOUND_LOOPS) as BoundLoop[];
    const runs = runPython(loops.map((loop) => ({ code: boundLines(loop).join("\n") + "\n" })));
    for (const [k, loop] of loops.entries()) {
      const { printed, error } = boundRun(loop);
      expect(runs[k].printed, loop).toBe(printed);
      const { report } = runs[k];
      expect(report.error ? `${report.error.type}: ${report.error.message}` : null, loop).toBe(error);
    }
  });

  it("prints what each probe shows, as Python does", () => {
    const probes = [null, ...(Object.keys(PROBES) as Probe[])];
    const runs = runPython(probes.map((probe) => ({ code: probeLines(probe).join("\n") + "\n" })));
    for (const [k, probe] of probes.entries()) {
      expect(runs[k].report.status, String(probe)).toBe("ok");
      expect(runs[k].printed, String(probe)).toBe(probeRun(probe));
    }
  });

  it("keeps one default list between calls, as Python does, until the default is None", () => {
    for (const fixed of [false, true]) {
      const [run] = runPython([{ code: defaultLines(fixed).join("\n") + "\n" }]);
      expect(run.report.status).toBe("ok");
      expect(run.printed, String(fixed)).toBe(
        defaultRun(fixed)
          .printed.map((line) => `${line}\n`)
          .join(""),
      );
    }
  });
});

describe.skipIf(!hasPython)("the testing visuals, against real pytest", () => {
  it("reports what pytest -q reports for each version of average and each choice of tests", () => {
    const names = AVERAGE_TESTS.map((t) => t.name);
    const choices: AverageTest[][] = [];
    for (let mask = 1; mask < 1 << names.length; mask++) choices.push(names.filter((_, k) => mask & (1 << k)));
    const versions = Object.keys(AVERAGE_VERSIONS) as AverageVersion[];
    const cases = versions.flatMap((version) => choices.map((tests) => ({ version, tests })));
    const runs = runPython(
      cases.map(({ version, tests }) => ({
        code: averageLines(version, tests).join("\n") + "\n",
        file: "test_average.py",
      })),
    );
    for (const [k, { version, tests }] of cases.entries()) {
      const lines = runs[k].printed.split("\n");
      const want = averageReport(version, tests);
      const label = `${version} ${tests.join(" ")}`;
      expect(lines.find((line) => /^[.F]+ +\[100%\]$/.test(line))?.replace(/ +\[100%\]$/, ""), label).toBe(
        want.progress,
      );
      expect(
        lines.filter((line) => line.startsWith("E ")).map((line) => line.slice(8)),
        label,
      ).toEqual(want.failures.flatMap((f) => f.lines));
      expect(
        lines.flatMap((line) => /^_+ (test_\w+) _+$/.exec(line)?.slice(1) ?? []),
        label,
      ).toEqual(want.failures.map((f) => f.name));
      expect(lines.at(-2)?.replace(/ in [\d.]+s$/, ""), label).toBe(want.summary);
    }
  });

  it("runs a parametrized table of marks as pytest does, case by case, on each version of grade", () => {
    const tables: GradeMark[][] = [...GRADE_MARKS.map((m) => [m]), [20, 60, 85], [49, 50, 69, 70], [...GRADE_MARKS]];
    const versions = Object.keys(GRADE_VERSIONS) as GradeVersion[];
    const cases = versions.flatMap((version) => tables.map((marks) => ({ version, marks })));
    const runs = runPython(
      cases.map(({ version, marks }) => ({
        code: gradeLines(version, marks).join("\n") + "\n",
        file: "test_grade.py",
      })),
    );
    for (const [k, { version, marks }] of cases.entries()) {
      const lines = runs[k].printed.split("\n");
      const want = gradeReport(version, marks);
      const label = `${version} ${marks.join(" ")}`;
      expect(lines.find((line) => /^[.F]+ +\[100%\]$/.test(line))?.replace(/ +\[100%\]$/, ""), label).toBe(
        want.progress,
      );
      expect(
        lines.flatMap((line) => /^FAILED test_grade\.py::(\S+)/.exec(line)?.slice(1) ?? []),
        label,
      ).toEqual(want.failing);
      expect(lines.at(-2)?.replace(/ in [\d.]+s$/, ""), label).toBe(want.summary);
    }
  });

  it("passes and fails the cart's tests as pytest does, with one cart for the file or a fixture's for each test", () => {
    const cases = (["module", "fixture"] as CartMade[]).flatMap((made) =>
      CART_ORDERS.map((_, order) => ({ made, order })),
    );
    const runs = runPython(
      cases.map(({ made, order }) => ({ code: cartLines(made, order).join("\n") + "\n", file: "test_cart.py" })),
    );
    for (const [k, { made, order }] of cases.entries()) {
      const lines = runs[k].printed.split("\n");
      const want = cartRun(made, order);
      const label = `${made} ${order}`;
      expect(lines.find((line) => /^[.F]+ +\[100%\]$/.test(line))?.replace(/ +\[100%\]$/, ""), label).toBe(
        want.progress,
      );
      expect(
        lines.flatMap((line) => /^FAILED test_cart\.py::(\S+)/.exec(line)?.slice(1) ?? []),
        label,
      ).toEqual(want.failing);
      expect(lines.at(-2)?.replace(/ in [\d.]+s$/, ""), label).toBe(want.summary);
    }
  });

  it("runs each mutant of the leap-year rule against a table of years as pytest does", () => {
    const tables: LeapYear[][] = [...LEAP_YEARS.map((y) => [y]), [2024, 2023], [...LEAP_YEARS]];
    const mutants = Object.keys(LEAP_MUTANTS) as LeapMutant[];
    const cases = mutants.flatMap((mutant) => tables.map((years) => ({ mutant, years })));
    const runs = runPython(
      cases.map(({ mutant, years }) => ({ code: leapLines(mutant, years).join("\n") + "\n", file: "test_leap.py" })),
    );
    for (const [k, { mutant, years }] of cases.entries()) {
      const lines = runs[k].printed.split("\n");
      const want = leapReport(mutant, years);
      const label = `${mutant} ${years.join(" ")}`;
      expect(lines.find((line) => /^[.F]+ +\[100%\]$/.test(line))?.replace(/ +\[100%\]$/, ""), label).toBe(
        want.progress,
      );
      expect(
        lines.flatMap((line) => /^FAILED test_leap\.py::(\S+)/.exec(line)?.slice(1) ?? []),
        label,
      ).toEqual(want.failing);
      expect(lines.at(-2)?.replace(/ in [\d.]+s$/, ""), label).toBe(want.summary);
    }
  });

  it("writes pytest.approx as pytest does, and passes and fails a value as pytest does", () => {
    const cases = APPROX_EXPECTED.flatMap((expected) =>
      APPROX_RELS.flatMap((rel) =>
        APPROX_ABSES.flatMap((abs) => APPROX_OFFSETS.map((offset) => ({ expected, rel, abs, offset }))),
      ),
    );
    const results = python<[string, boolean][]>(
      [
        "import pytest",
        "null = None",
        `cases = ${JSON.stringify(cases.map(({ expected, rel, abs, offset }) => [expected, rel, abs, offset]))}`,
        "def approx(e, rel, abs):",
        "    kw = {}",
        "    if rel is not None: kw['rel'] = rel",
        "    if abs is not None: kw['abs'] = abs",
        "    return pytest.approx(float(e), **kw)",
      ].join("\n"),
      "[[repr(approx(e, r, a)), (float(e) + o) == approx(e, r, a)] for e, r, a, o in cases]",
    );
    for (const [k, { expected, rel, abs, offset }] of cases.entries()) {
      const label = `${expected} rel=${rel} abs=${abs} +${offset}`;
      expect(approxRepr(expected, rel, abs), label).toBe(results[k][0]);
      expect(approxEqual(expected + offset, expected, rel, abs), label).toBe(results[k][1]);
    }
  });
});
