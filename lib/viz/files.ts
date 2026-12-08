/**
 * Files, errors and data, worked out for the visuals of Files and errors: what a
 * file holds after each block that writes it and what reading it gives,
 * which lines of a try statement run, how far a raised error travels up the
 * calls, what a parser makes of each line of a file, and what JSON makes of
 * a value. tests/unit/viz.test.ts runs each one in real Python and checks
 * it. Pure, and safe to send to the browser.
 */
import { floatRepr, strRepr } from "./python";

// ---------------------------------------------------------------------------
// Writing a file, then reading it back

/** The mode the second block opens the file in: write afresh, or append. */
export const SECOND_MODES = ["w", "a"] as const;
export type SecondMode = (typeof SECOND_MODES)[number];

/** Ways to read the file back, each as the line that prints what it gives. */
export const READERS = {
  "read()": "    print(repr(f.read()))",
  "readlines()": "    print(f.readlines())",
  strip: "    print([line.strip() for line in f])",
} as const;
export type ReaderName = keyof typeof READERS;

export const FILE_NAME = "log.txt";

/** The program: two blocks that write the file, then one that reads it. */
export function fileLines(mode: SecondMode, reader: ReaderName): string[] {
  return [
    `with open("${FILE_NAME}", "w") as f:`,
    `    f.write("step 1\\n")`,
    `    f.write("step 2\\n")`,
    `with open("${FILE_NAME}", "${mode}") as f:`,
    `    f.write("step 3\\n")`,
    `with open("${FILE_NAME}") as f:`,
    READERS[reader],
  ];
}

/** The lines of each block, by their index in fileLines. */
export const FILE_BLOCKS: readonly (readonly number[])[] = [
  [0, 1, 2],
  [3, 4],
  [5, 6],
];

/**
 * The file's text once each block has finished (null before it exists), and
 * what the last block prints. A block's writes reach the file when the with
 * block closes it.
 */
export function fileRun(mode: SecondMode, reader: ReaderName): { after: (string | null)[]; printed: string } {
  const first = "step 1\nstep 2\n";
  const second = mode === "w" ? "step 3\n" : `${first}step 3\n`;
  const lines = second.split(/(?<=\n)/).filter(Boolean);
  const printed =
    reader === "read()"
      ? strRepr(second)
      : reader === "readlines()"
        ? `[${lines.map(strRepr).join(", ")}]`
        : `[${lines.map((l) => strRepr(l.trim())).join(", ")}]`;
  return { after: [null, first, second, second], printed };
}

// ---------------------------------------------------------------------------
// Which lines of a try statement run

/** Texts the program can be given, each meeting a different branch. */
export const TRY_TEXTS = ["25", "4x", "0"] as const;
export type TryText = (typeof TRY_TEXTS)[number];

/** The program, with or without the except that catches ZeroDivisionError. */
export function tryLines(text: TryText, catchZero: boolean): string[] {
  return [
    `text = ${strRepr(text)}`,
    "try:",
    "    n = int(text)",
    "    print(100 // n)",
    "except ValueError:",
    '    print("not a whole number")',
    ...(catchZero ? ["except ZeroDivisionError:", '    print("cannot divide by 0")'] : []),
    "else:",
    '    print("worked")',
    "finally:",
    '    print("done")',
    'print("after")',
  ];
}

/**
 * The lines that run, in order, by their index in tryLines, as Python's own
 * tracer reports them: an except line runs whenever Python checks it,
 * whether or not it matches, and the else: and finally: lines hold no code
 * of their own. Then what is printed, and the error the program stops
 * with, if any.
 */
export function tryRun(text: TryText, catchZero: boolean): { ran: number[]; printed: string; error: string | null } {
  const lines = tryLines(text, catchZero);
  const elseBody = lines.indexOf("else:") + 1;
  const finallyBody = lines.indexOf("finally:") + 1;
  const after = lines.indexOf('print("after")');
  if (text === "4x") {
    return { ran: [0, 1, 2, 4, 5, finallyBody, after], printed: "not a whole number\ndone\nafter\n", error: null };
  }
  if (text === "0") {
    if (catchZero)
      return {
        ran: [0, 1, 2, 3, 4, 6, 7, finallyBody, after],
        printed: "cannot divide by 0\ndone\nafter\n",
        error: null,
      };
    return { ran: [0, 1, 2, 3, 4, finallyBody], printed: "done\n", error: "ZeroDivisionError: division by zero" };
  }
  return { ran: [0, 1, 2, 3, elseBody, finallyBody, after], printed: "4\nworked\ndone\nafter\n", error: null };
}

// ---------------------------------------------------------------------------
// How far a raised error travels

/** Where the program catches the error, if anywhere. */
export const CATCHES = ["nowhere", "in average", "around the call"] as const;
export type Catch = (typeof CATCHES)[number];

export const AGE_LISTS = {
  "one negative": [30, -4, 25],
  "all fine": [30, 24, 25],
} as const;
export type AgeListName = keyof typeof AGE_LISTS;

/** The program, with its try where the learner chose. */
export function travelLines(place: Catch, list: AgeListName): string[] {
  const ages = `[${AGE_LISTS[list].join(", ")}]`;
  const check = [
    "def check(age):",
    "    if age < 0:",
    '        raise ValueError("age cannot be negative")',
    "    return age",
    "",
  ];
  const average =
    place === "in average"
      ? [
          "def average(ages):",
          "    total = 0",
          "    count = 0",
          "    for a in ages:",
          "        try:",
          "            total += check(a)",
          "            count += 1",
          "        except ValueError:",
          '            print("skipped", a)',
          "    return total / count",
          "",
        ]
      : [
          "def average(ages):",
          "    total = 0",
          "    for a in ages:",
          "        total += check(a)",
          "    return total / len(ages)",
          "",
        ];
  const call =
    place === "around the call"
      ? ["try:", `    print(average(${ages}))`, "except ValueError as e:", '    print("could not average:", e)']
      : [`print(average(${ages}))`];
  return [...check, ...average, ...call];
}

/** What happens in each frame of the call stack: the program, then average, then check. */
export type Fate = "raised here" | "passed through" | "caught here" | "no error";

/** What each frame does with the error, what is printed, and the error the program stops with, if any. */
export function travel(
  place: Catch,
  list: AgeListName,
): { frames: { name: string; fate: Fate }[]; printed: string; error: string | null } {
  const ages = AGE_LISTS[list];
  const names = ["the program", "average", "check"];
  const bad = ages.filter((a) => a < 0);
  if (bad.length === 0) {
    const mean = floatRepr(ages.reduce((s, a) => s + a, 0) / ages.length);
    return { frames: names.map((name) => ({ name, fate: "no error" })), printed: `${mean}\n`, error: null };
  }
  if (place === "in average") {
    const good = ages.filter((a) => a >= 0);
    const mean = floatRepr(good.reduce((s, a) => s + a, 0) / good.length);
    return {
      frames: [
        { name: names[0], fate: "no error" },
        { name: names[1], fate: "caught here" },
        { name: names[2], fate: "raised here" },
      ],
      printed: `${bad.map((a) => `skipped ${a}\n`).join("")}${mean}\n`,
      error: null,
    };
  }
  if (place === "around the call") {
    return {
      frames: [
        { name: names[0], fate: "caught here" },
        { name: names[1], fate: "passed through" },
        { name: names[2], fate: "raised here" },
      ],
      printed: "could not average: age cannot be negative\n",
      error: null,
    };
  }
  return {
    frames: [
      { name: names[0], fate: "passed through" },
      { name: names[1], fate: "passed through" },
      { name: names[2], fate: "raised here" },
    ],
    printed: "",
    error: "ValueError: age cannot be negative",
  };
}

// ---------------------------------------------------------------------------
// Reading records from a file, line by line

/** Two small files of names and marks, each with a header and some bad lines. */
export const PARSE_FILES = {
  "marks.csv": "name,mark\nAsha,72\nRavi,absent\nMeera,88\n\nKabir,61,extra\nDiya,90\n",
  "scores.csv": "name,mark\nIsha,55\nArjun,6O\nRohan,47\nZoya\n",
} as const;
export type ParseFileName = keyof typeof PARSE_FILES;

/** The program that reads a file of names and marks into a list of tuples, counting the bad lines. */
export function parseLines(name: ParseFileName): string[] {
  return [
    "marks = []",
    "bad = 0",
    `with open("${name}") as f:`,
    "    rows = f.read().splitlines()",
    "for line in rows[1:]:",
    "    try:",
    '        name, mark = line.split(",")',
    "        marks.append((name, int(mark)))",
    "    except ValueError:",
    "        bad += 1",
    "print(marks)",
    "print(bad)",
  ];
}

export type ParseStep = {
  line: string;
  fields: string[];
  /** The record kept, as Python prints it, or null when the line is bad. */
  kept: string | null;
  /** The error the line raises, as Python writes it, or null when it is kept. */
  error: string | null;
  /** The list of records after this line, as Python prints it. */
  marks: string;
  bad: number;
};

/** One step for each line after the header, and what the program prints at the end. */
export function parseSteps(name: ParseFileName): { steps: ParseStep[]; printed: string } {
  const rows = PARSE_FILES[name].split("\n").slice(0, -1);
  const kept: string[] = [];
  let bad = 0;
  const steps = rows.slice(1).map((line) => {
    const fields = line.split(",");
    let error: string | null = null;
    let record: string | null = null;
    if (fields.length !== 2) {
      error =
        fields.length > 2
          ? `ValueError: too many values to unpack (expected 2, got ${fields.length})`
          : `ValueError: not enough values to unpack (expected 2, got ${fields.length})`;
    } else if (!/^\s*[+-]?\d+(_\d+)*\s*$/.test(fields[1])) {
      error = `ValueError: invalid literal for int() with base 10: ${strRepr(fields[1])}`;
    } else {
      record = `(${strRepr(fields[0])}, ${Number(fields[1].replace(/_/g, ""))})`;
      kept.push(record);
    }
    if (error) bad += 1;
    return { line, fields, kept: record, error, marks: `[${kept.join(", ")}]`, bad };
  });
  return { steps, printed: `[${kept.join(", ")}]\n${bad}\n` };
}

// ---------------------------------------------------------------------------
// Values through JSON and back

/** A Python value that JSON can hold, or nearly. */
export type PyValue =
  | { kind: "str"; value: string }
  | { kind: "int"; value: number }
  | { kind: "float"; value: number }
  | { kind: "bool"; value: boolean }
  | { kind: "none" }
  | { kind: "list"; items: PyValue[] }
  | { kind: "tuple"; items: PyValue[] }
  | { kind: "dict"; pairs: [PyValue, PyValue][] };

const s = (value: string): PyValue => ({ kind: "str", value });
const i = (value: number): PyValue => ({ kind: "int", value });
const f = (value: number): PyValue => ({ kind: "float", value });
const list = (...items: PyValue[]): PyValue => ({ kind: "list", items });
const tuple = (...items: PyValue[]): PyValue => ({ kind: "tuple", items });
const dict = (...pairs: [PyValue, PyValue][]): PyValue => ({ kind: "dict", pairs });

/** Values to send through JSON: two that come back as they went, and three that change on the way. */
export const JSON_VALUES = {
  record: dict([s("name"), s("Asha")], [s("marks"), list(i(72), i(85))]),
  settings: dict([s("lr"), f(0.001)], [s("done"), { kind: "bool", value: true }], [s("note"), { kind: "none" }]),
  shape: dict([s("size"), tuple(i(32), i(3))]),
  counts: dict([i(1), s("one")], [i(2), s("two")]),
  steps: list(dict([s("step"), i(1)], [s("loss"), f(2.5)]), dict([s("step"), i(2)], [s("loss"), f(1.75)])),
} as const satisfies Record<string, PyValue>;
export type JsonValueName = keyof typeof JSON_VALUES;

/** How Python prints a value. */
export function pyRepr(v: PyValue): string {
  switch (v.kind) {
    case "str":
      return strRepr(v.value);
    case "int":
      return String(v.value);
    case "float":
      return floatRepr(v.value);
    case "bool":
      return v.value ? "True" : "False";
    case "none":
      return "None";
    case "list":
      return `[${v.items.map(pyRepr).join(", ")}]`;
    case "tuple":
      return v.items.length === 1 ? `(${pyRepr(v.items[0])},)` : `(${v.items.map(pyRepr).join(", ")})`;
    case "dict":
      return `{${v.pairs.map(([k, x]) => `${pyRepr(k)}: ${pyRepr(x)}`).join(", ")}}`;
  }
}

/** A string as JSON writes it, in double quotes. */
const jsonString = (text: string) => JSON.stringify(text);

/** A key as json.dumps writes it: keys are always strings in JSON. */
function jsonKey(k: PyValue): string {
  switch (k.kind) {
    case "str":
      return jsonString(k.value);
    case "int":
      return jsonString(String(k.value));
    case "float":
      return jsonString(floatRepr(k.value));
    case "bool":
      return jsonString(k.value ? "true" : "false");
    case "none":
      return jsonString("null");
    default:
      throw new Error("A dictionary key that JSON cannot hold");
  }
}

/** json.dumps(v), or json.dumps(v, indent=2) with an indent. */
export function jsonDumps(v: PyValue, indent = 0, depth = 0): string {
  const pad = (d: number) => (indent ? `\n${" ".repeat(indent * d)}` : "");
  switch (v.kind) {
    case "str":
      return jsonString(v.value);
    case "int":
      return String(v.value);
    case "float":
      return floatRepr(v.value);
    case "bool":
      return v.value ? "true" : "false";
    case "none":
      return "null";
    case "list":
    case "tuple": {
      if (v.items.length === 0) return "[]";
      const parts = v.items.map((x) => `${pad(depth + 1)}${jsonDumps(x, indent, depth + 1)}`);
      return `[${parts.join(indent ? "," : ", ")}${pad(depth)}]`;
    }
    case "dict": {
      if (v.pairs.length === 0) return "{}";
      const parts = v.pairs.map(([k, x]) => `${pad(depth + 1)}${jsonKey(k)}: ${jsonDumps(x, indent, depth + 1)}`);
      return `{${parts.join(indent ? "," : ", ")}${pad(depth)}}`;
    }
  }
}

/** json.loads(json.dumps(v)): tuples come back as lists, and keys as strings. */
export function jsonRoundTrip(v: PyValue): PyValue {
  switch (v.kind) {
    case "list":
    case "tuple":
      return { kind: "list", items: v.items.map(jsonRoundTrip) };
    case "dict":
      return {
        kind: "dict",
        pairs: v.pairs.map(([k, x]) => [{ kind: "str", value: JSON.parse(jsonKey(k)) as string }, jsonRoundTrip(x)]),
      };
    default:
      return v;
  }
}

/** Python's == on the values above: a list never equals a tuple, and 1 never equals "1". (None of them sets a bool beside a number.) */
export function pyEqual(a: PyValue, b: PyValue): boolean {
  if (a.kind === "bool" || b.kind === "bool") return a.kind === "bool" && b.kind === "bool" && a.value === b.value;
  const number = (v: PyValue) => (v.kind === "int" || v.kind === "float" ? v.value : null);
  if (number(a) !== null || number(b) !== null) return number(a) === number(b);
  if (a.kind !== b.kind) return false;
  switch (a.kind) {
    case "str":
      return a.value === (b as typeof a).value;
    case "none":
      return true;
    case "list":
    case "tuple": {
      const other = (b as typeof a).items;
      return a.items.length === other.length && a.items.every((x, k) => pyEqual(x, other[k]));
    }
    case "dict": {
      const other = (b as typeof a).pairs;
      return (
        a.pairs.length === other.length &&
        a.pairs.every(([k, x]) => other.some(([k2, x2]) => pyEqual(k, k2) && pyEqual(x, x2)))
      );
    }
    default:
      return false;
  }
}
