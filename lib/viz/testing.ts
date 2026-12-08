/**
 * Testing with pytest, worked out for the visuals of Testing with pytest: what pytest
 * -q reports for a small test file, test by test. tests/unit/viz.test.ts
 * runs each file through pytest and checks it. Pure, and safe to send to
 * the browser.
 */
import { listText } from "./collections";
import { floatRepr, roundHalfEven } from "./python";

/** What pytest -q prints for a run: its progress line, each failure's E lines, and its summary line without the time. */
export type PytestReport = { progress: string; failures: { name: string; lines: string[] }[]; summary: string };

/** pytest's summary: failures first, then passes, or "no tests ran". */
export function summaryLine(failed: number, passed: number): string {
  const parts = [failed > 0 ? `${failed} failed` : null, passed > 0 ? `${passed} passed` : null].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "no tests ran";
}

// ---------------------------------------------------------------------------
// Your first tests: three ways to write average, and four tests of it

export const AVERAGE_VERSIONS = {
  "//": "sum(marks) // len(marks)",
  "/": "sum(marks) / len(marks)",
  round: "round(sum(marks) / len(marks))",
} as const;

export type AverageVersion = keyof typeof AVERAGE_VERSIONS;

export const AVERAGE_TESTS = [
  { name: "test_whole", marks: [2, 4], want: "3" },
  { name: "test_half", marks: [1, 2], want: "1.5" },
  { name: "test_single", marks: [7], want: "7" },
  { name: "test_negative", marks: [-1, -2], want: "-1.5" },
] as const;

export type AverageTest = (typeof AVERAGE_TESTS)[number]["name"];

/** The test file: average, written one way, and the chosen tests. */
export function averageLines(version: AverageVersion, tests: readonly AverageTest[]): string[] {
  const lines = ["def average(marks):", `    return ${AVERAGE_VERSIONS[version]}`];
  for (const t of AVERAGE_TESTS.filter((t) => tests.includes(t.name))) {
    lines.push("", "", `def ${t.name}():`, `    assert average(${listText(t.marks)}) == ${t.want}`);
  }
  return lines;
}

/** What average gives for some marks, written as Python writes it. */
export function averageOf(version: AverageVersion, marks: readonly number[]): { text: string; value: number } {
  const total = marks.reduce((a, b) => a + b, 0);
  if (version === "//") {
    const value = Math.floor(total / marks.length);
    return { text: String(value), value };
  }
  if (version === "/") {
    const value = total / marks.length;
    return { text: floatRepr(value), value };
  }
  const value = roundHalfEven(total / marks.length);
  return { text: String(value), value };
}

/** What pytest -q reports for the file. */
export function averageReport(version: AverageVersion, tests: readonly AverageTest[]): PytestReport {
  let progress = "";
  const failures: PytestReport["failures"] = [];
  for (const t of AVERAGE_TESTS.filter((t) => tests.includes(t.name))) {
    const got = averageOf(version, t.marks);
    if (got.value === Number(t.want)) {
      progress += ".";
    } else {
      progress += "F";
      failures.push({
        name: t.name,
        lines: [`assert ${got.text} == ${t.want}`, ` +  where ${got.text} = average(${listText(t.marks)})`],
      });
    }
  }
  return { progress, failures, summary: summaryLine(failures.length, progress.length - failures.length) };
}

// ---------------------------------------------------------------------------
// Errors and floats: pytest.approx and its tolerance

/** pytest.approx's defaults: a millionth of the expected value, and never less than 1e-12. */
export const APPROX_REL = 1e-6;
export const APPROX_ABS = 1e-12;

/** How far from `expected` a value may be: abs alone if only abs is given, otherwise the larger of rel times the expected value and abs. */
export function approxTolerance(expected: number, rel: number | null = null, abs: number | null = null): number {
  if (rel === null && abs !== null) return abs;
  return Math.max((rel ?? APPROX_REL) * Math.abs(expected), abs ?? APPROX_ABS);
}

/** Python's format(x, ".1e"): one digit after the point, and an exponent of at least two digits. */
export function exp1(x: number): string {
  const [mantissa, e] = x.toExponential(1).split("e");
  const n = Number(e);
  return `${mantissa}e${n < 0 ? "-" : "+"}${String(Math.abs(n)).padStart(2, "0")}`;
}

/** Python's format(x, "n") for a tolerance from 0.001 up to 1000: six significant figures, trailing zeros dropped. */
function general(x: number): string {
  return String(Number(x.toPrecision(6)));
}

/** How pytest writes approx(expected, ...) in a report, as "2.4 ± 2.4e-06". */
export function approxRepr(expected: number, rel: number | null = null, abs: number | null = null): string {
  const t = approxTolerance(expected, rel, abs);
  return `${floatRepr(expected)} ± ${t >= 1e-3 && t < 1e3 ? general(t) : exp1(t)}`;
}

/** Whether `actual == pytest.approx(expected, ...)` holds: exactly equal, or within the tolerance. */
export function approxEqual(actual: number, expected: number, rel: number | null = null, abs: number | null = null) {
  return actual === expected || Math.abs(expected - actual) <= approxTolerance(expected, rel, abs);
}

/** The expected values, tolerances and offsets the approx visual offers. */
export const APPROX_EXPECTED = [2.4, 0.3, 1500.0, 0.0] as const;
export const APPROX_RELS = [null, 0.001, 0.01] as const;
export const APPROX_ABSES = [null, 0.001, 0.1] as const;
export const APPROX_OFFSETS = [0, 1e-13, 1e-9, 1e-7, 1e-5, 0.0005, 0.005, 0.05, 0.5] as const;

// ---------------------------------------------------------------------------
// One test, many cases: grade, written four ways, and a table of marks

/** grade's two conditions: A from 70, B from 50, as it should be, and three ways of getting a boundary wrong. */
export const GRADE_VERSIONS = {
  right: { a: "mark >= 70", b: "mark >= 50" },
  "a-above": { a: "mark > 70", b: "mark >= 50" },
  "b-above": { a: "mark >= 70", b: "mark > 50" },
  "b-forty": { a: "mark >= 70", b: "mark >= 40" },
} as const;

export type GradeVersion = keyof typeof GRADE_VERSIONS;

/** The marks the table may hold, in order. */
export const GRADE_MARKS = [20, 45, 49, 50, 51, 60, 69, 70, 71, 85] as const;

export type GradeMark = (typeof GRADE_MARKS)[number];

function holds(condition: string, mark: number): boolean {
  const [, op, limit] = condition.split(" ");
  return op === ">=" ? mark >= Number(limit) : mark > Number(limit);
}

/** What a version of grade gives for a mark. */
export function gradeOf(version: GradeVersion, mark: number): "A" | "B" | "C" {
  const { a, b } = GRADE_VERSIONS[version];
  return holds(a, mark) ? "A" : holds(b, mark) ? "B" : "C";
}

/** The test file: grade, written one way, and one test parametrized over the marks, each with the grade it should give. */
export function gradeLines(version: GradeVersion, marks: readonly GradeMark[]): string[] {
  const { a, b } = GRADE_VERSIONS[version];
  return [
    "import pytest",
    "",
    "",
    "def grade(mark):",
    `    if ${a}:`,
    '        return "A"',
    `    elif ${b}:`,
    '        return "B"',
    "    else:",
    '        return "C"',
    "",
    "",
    '@pytest.mark.parametrize("mark, want", [',
    ...GRADE_MARKS.filter((m) => marks.includes(m)).map((m) => `    (${m}, "${gradeOf("right", m)}"),`),
    "])",
    "def test_grade(mark, want):",
    "    assert grade(mark) == want",
  ];
}

/** What pytest -q reports: a dot or an F for each case in order, the names of the cases that fail, and the summary. */
export function gradeReport(
  version: GradeVersion,
  marks: readonly GradeMark[],
): { progress: string; failing: string[]; summary: string } {
  const rows = GRADE_MARKS.filter((m) => marks.includes(m)).map((m) => ({
    name: `test_grade[${m}-${gradeOf("right", m)}]`,
    passes: gradeOf(version, m) === gradeOf("right", m),
  }));
  const failing = rows.filter((r) => !r.passes).map((r) => r.name);
  return {
    progress: rows.map((r) => (r.passes ? "." : "F")).join(""),
    failing,
    summary: summaryLine(failing.length, rows.length - failing.length),
  };
}

// ---------------------------------------------------------------------------
// Fixtures: one list for the whole file, or a fresh one for each test

export type CartMade = "module" | "fixture";

/** Three tests of a shopping cart: what each adds, and what it asserts about the cart after. */
export const CART_TESTS = [
  { name: "test_add_pen", adds: ["pen"], check: 'cart == ["pen"]', holds: (cart: string[]) => cart.join() === "pen" },
  {
    name: "test_add_two",
    adds: ["ink", "pad"],
    check: "len(cart) == 2",
    holds: (cart: string[]) => cart.length === 2,
  },
  { name: "test_starts_empty", adds: [], check: "cart == []", holds: (cart: string[]) => cart.length === 0 },
] as const;

export type CartTest = (typeof CART_TESTS)[number]["name"];

/** The orders the tests may be written in. */
export const CART_ORDERS: readonly (readonly CartTest[])[] = [
  ["test_add_pen", "test_add_two", "test_starts_empty"],
  ["test_starts_empty", "test_add_pen", "test_add_two"],
  ["test_add_two", "test_starts_empty", "test_add_pen"],
];

const pyList = (xs: readonly string[]) => `[${xs.map((x) => `'${x}'`).join(", ")}]`;

/** The test file: the cart made once at the top, or by a fixture, then the three tests in the chosen order. */
export function cartLines(made: CartMade, order: number): string[] {
  const out =
    made === "module" ? ["cart = []"] : ["import pytest", "", "", "@pytest.fixture", "def cart():", "    return []"];
  for (const name of CART_ORDERS[order]) {
    const t = CART_TESTS.find((x) => x.name === name)!;
    out.push(
      "",
      "",
      `def ${t.name}(${made === "fixture" ? "cart" : ""}):`,
      ...t.adds.map((a) => `    cart.append("${a}")`),
      `    assert ${t.check}`,
    );
  }
  return out;
}

/** What each test starts and ends with, whether it passes, and pytest's progress and summary. */
export function cartRun(
  made: CartMade,
  order: number,
): {
  rows: { name: CartTest; starts: string; ends: string; passes: boolean }[];
  progress: string;
  failing: string[];
  summary: string;
} {
  let shared: string[] = [];
  const rows = CART_ORDERS[order].map((name) => {
    const t = CART_TESTS.find((x) => x.name === name)!;
    const cart = made === "module" ? shared : [];
    const starts = pyList(cart);
    cart.push(...t.adds);
    if (made === "module") shared = cart;
    return { name, starts, ends: pyList(cart), passes: t.holds(cart) };
  });
  const failing = rows.filter((r) => !r.passes).map((r) => r.name);
  return {
    rows,
    progress: rows.map((r) => (r.passes ? "." : "F")).join(""),
    failing,
    summary: summaryLine(failing.length, rows.length - failing.length),
  };
}

// ---------------------------------------------------------------------------
// Planted bugs: mutants of a leap-year rule, and the years that catch them

export const LEAP_RIGHT = "year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)";

/** Five mutants of the leap-year rule, each one small change to it. */
export const LEAP_MUTANTS = {
  "no-century": { code: "year % 4 == 0", is: (y: number) => y % 4 === 0 },
  "no-400": { code: "year % 4 == 0 and year % 100 != 0", is: (y: number) => y % 4 === 0 && y % 100 !== 0 },
  "or-to-and": {
    code: "year % 4 == 0 and (year % 100 != 0 and year % 400 == 0)",
    is: (y: number) => y % 4 === 0 && y % 100 !== 0 && y % 400 === 0,
  },
  "every-2": {
    code: "year % 2 == 0 and (year % 100 != 0 or year % 400 == 0)",
    is: (y: number) => y % 2 === 0 && (y % 100 !== 0 || y % 400 === 0),
  },
  "400-flipped": {
    code: "year % 4 == 0 and (year % 100 != 0 or year % 400 != 0)",
    is: (y: number) => y % 4 === 0 && (y % 100 !== 0 || y % 400 !== 0),
  },
} as const;

export type LeapMutant = keyof typeof LEAP_MUTANTS;

/** The years the table may hold. */
export const LEAP_YEARS = [2024, 2023, 2002, 1900, 2000, 2100] as const;

export type LeapYear = (typeof LEAP_YEARS)[number];

/** Whether a year is a leap year, by the right rule. */
export const isLeap = (y: number) => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);

/** The test file: the mutant in place of the rule, and one test parametrized over the years, each with the answer the right rule gives. */
export function leapLines(mutant: LeapMutant, years: readonly LeapYear[]): string[] {
  return [
    "import pytest",
    "",
    "",
    "def is_leap(year):",
    `    return ${LEAP_MUTANTS[mutant].code}`,
    "",
    "",
    '@pytest.mark.parametrize("year, want", [',
    ...LEAP_YEARS.filter((y) => years.includes(y)).map((y) => `    (${y}, ${isLeap(y) ? "True" : "False"}),`),
    "])",
    "def test_is_leap(year, want):",
    "    assert is_leap(year) == want",
  ];
}

/** What pytest -q reports for a mutant: a dot or an F for each year in order, the failing cases, and the summary. */
export function leapReport(
  mutant: LeapMutant,
  years: readonly LeapYear[],
): { progress: string; failing: string[]; summary: string } {
  const rows = LEAP_YEARS.filter((y) => years.includes(y)).map((y) => ({
    name: `test_is_leap[${y}-${isLeap(y) ? "True" : "False"}]`,
    passes: LEAP_MUTANTS[mutant].is(y) === isLeap(y),
  }));
  const failing = rows.filter((r) => !r.passes).map((r) => r.name);
  return {
    progress: rows.map((r) => (r.passes ? "." : "F")).join(""),
    failing,
    summary: summaryLine(failing.length, rows.length - failing.length),
  };
}
