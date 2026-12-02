import { describe, expect, it } from "vitest";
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
});
