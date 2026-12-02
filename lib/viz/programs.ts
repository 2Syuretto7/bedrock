/**
 * The small programs the lessons' visuals step through, with what Python
 * does on each line. tests/unit/viz.test.ts runs each one in real Python
 * and checks every line's output, names and traceback against these.
 */

/** A line of a program, and what it prints, if anything. A comment prints nothing and is never run. */
export type ProgramLine = { code: string; prints?: string };

/** The first program: top to bottom, one line at a time, comments skipped, and print's two settings. */
export const FIRST_PROGRAM: ProgramLine[] = [
  { code: "# How long is a day?" },
  { code: 'print("Hours:", 24)', prints: "Hours: 24\n" },
  { code: 'print("Minutes:", 24 * 60)', prints: "Minutes: 1440\n" },
  { code: '# print("This line is switched off")' },
  { code: 'print("Seconds", end=": ")', prints: "Seconds: " },
  { code: "print(24 * 60 * 60)", prints: "86400\n" },
  { code: "print()", prints: "\n" },
  { code: 'print("h", "m", "s", sep=" > ")', prints: "h > m > s\n" },
];

/**
 * A trace: after each line, every name and the value it refers to, in the
 * order the names were made, with the right side worked out where there
 * is one.
 */
export type TraceLine = { code: string; working?: string[]; names: Array<[string, string]>; prints?: string };

export const TRACE: TraceLine[] = [
  { code: "price = 120", names: [["price", "120"]] },
  {
    code: "count = 3",
    names: [
      ["price", "120"],
      ["count", "3"],
    ],
  },
  {
    code: "total = price * count",
    working: ["price * count", "120 * 3", "360"],
    names: [
      ["price", "120"],
      ["count", "3"],
      ["total", "360"],
    ],
  },
  {
    code: "price = 150",
    names: [
      ["price", "150"],
      ["count", "3"],
      ["total", "360"],
    ],
  },
  {
    code: "count += 1",
    working: ["count + 1", "3 + 1", "4"],
    names: [
      ["price", "150"],
      ["count", "4"],
      ["total", "360"],
    ],
  },
  {
    code: "print(total)",
    prints: "360\n",
    names: [
      ["price", "150"],
      ["count", "4"],
      ["total", "360"],
    ],
  },
  {
    code: "total = price * count",
    working: ["price * count", "150 * 4", "600"],
    names: [
      ["price", "150"],
      ["count", "4"],
      ["total", "600"],
    ],
  },
];

/** A program that crashes, what it printed first, and the traceback Bedrock shows. */
export type Crash = { error: string; file: string; code: string; printed: string; line: number; traceback: string };

export const CRASHES: Crash[] = [
  {
    error: "NameError",
    file: "crash.py",
    code: `loss = 2.31
print("before")
print(los)
print("after")`,
    printed: "before\n",
    line: 3,
    traceback: `Traceback (most recent call last):
  File "crash.py", line 3, in <module>
    print(los)
          ^^^
NameError: name 'los' is not defined
`,
  },
  {
    error: "TypeError",
    file: "crash.py",
    code: `loss = 2.31
step = 100
print("before")
print("Loss: " + loss)
print("after")`,
    printed: "before\n",
    line: 4,
    traceback: `Traceback (most recent call last):
  File "crash.py", line 4, in <module>
    print("Loss: " + loss)
          ~~~~~~~~~^~~~~~
TypeError: can only concatenate str (not "float") to str
`,
  },
  {
    error: "ValueError",
    file: "crash.py",
    code: `print("before")
n = int("seven")
print("after")`,
    printed: "before\n",
    line: 2,
    traceback: `Traceback (most recent call last):
  File "crash.py", line 2, in <module>
    n = int("seven")
ValueError: invalid literal for int() with base 10: 'seven'
`,
  },
  {
    error: "ZeroDivisionError",
    file: "crash.py",
    code: `total = 10
count = 0
print("before")
print("still going")
mean = total / count
print("after")`,
    printed: "before\nstill going\n",
    line: 5,
    traceback: `Traceback (most recent call last):
  File "crash.py", line 5, in <module>
    mean = total / count
           ~~~~~~^~~~~~~
ZeroDivisionError: division by zero
`,
  },
  {
    error: "SyntaxError",
    file: "crash.py",
    code: `print("before")
print("hi"
print("after")`,
    printed: "",
    line: 2,
    traceback: `Traceback (most recent call last):
  File "crash.py", line 2
    print("hi"
         ^
SyntaxError: '(' was never closed
`,
  },
];

/** What each line of a traceback is, for reading it from the bottom up. */
export type TracebackPart = "header" | "where" | "code" | "marks" | "error";

export function tracebackParts(traceback: string): Array<{ text: string; part: TracebackPart }> {
  const lines = traceback.replace(/\n$/, "").split("\n");
  return lines.map((text, i) => {
    if (i === 0 && text.startsWith("Traceback")) return { text, part: "header" };
    if (i === lines.length - 1) return { text, part: "error" };
    if (text.startsWith("  File ")) return { text, part: "where" };
    if (/^\s+[~^]+\s*$/.test(text)) return { text, part: "marks" };
    return { text, part: "code" };
  });
}
