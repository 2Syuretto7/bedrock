import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Whole programs and Python's toolbox, each served as written. */
export const questions = [
  written({
    id: "pp-builtins",
    concept: "py.builtins",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pp-builtins",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(abs(-7), abs(3 - 10))
print(max(3, 9, 4), min(3, 9, 4))
print(round(3.14159, 2))
`,
    },
    key: {
      kind: "output",
      expected: `7 7
9 3
3.14`,
    },
    wrong: ["7 -7\n9 3\n3.14", "7 7\n9 3\n3.1", "7 7\n3 9\n3.14"],
    explanation:
      "abs gives the distance from 0, so abs(−7) and abs(3 − 10) are both 7. max and min pick the largest and smallest of their values. round(x, 2) keeps 2 digits after the point.",
    hints: ["abs gives the distance from 0.", "round(x, 2) keeps two digits after the point."],
  }),
  written({
    id: "pp-round",
    concept: "py.builtins",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pp-round",
    prompt: "What does this print?",
    question: {
      kind: "choice",
      options: ["`3 4`", "`2 4`", "`2 3`", "`3 3`"],
      code: `print(round(2.5), round(3.5))
`,
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "When a number is exactly halfway, Python's round goes to the even neighbour: 2.5 becomes 2 and 3.5 becomes 4. Always rounding halves up would push totals slightly upwards over many roundings.",
    hints: ["A number exactly halfway goes to the even neighbour.", "Which of 2 and 3 is even? Of 3 and 4?"],
    run: "stdout",
  }),
  written({
    id: "pp-import-error",
    concept: "py.imports",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pp-import-error",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: ["It prints `4.0`", "It prints `4`", "It stops with `NameError`", "It stops with `ValueError`"],
      code: `print(math.sqrt(16))
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Nothing has made the name math refer to anything yet: that is what import math does. Without it, Python stops with NameError on the first use.",
    hints: ["Where would the name math get its value from?", "What does Python do with a name that has no value?"],
    run: "error",
  }),
  written({
    id: "pp-gcd",
    concept: "py.imports",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pp-gcd",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import math

print(2 ** 3 * 3 ** 2 * 5)
print(math.gcd(360, 84))
`,
    },
    key: {
      kind: "output",
      expected: `360
12`,
    },
    wrong: ["2880\n12", "360\n6", "360\n24"],
    explanation:
      "2³ × 3² × 5 = 8 × 9 × 5 = 360. The divisors of 84 are 1, 2, 3, 4, 6, 7, 12, 14, 21, 28, 42 and 84, and the largest of them that also divides 360 is 12.",
    hints: [
      "Work out the powers first.",
      "List what divides 84, from the largest down, and stop at the first that also divides 360.",
    ],
  }),
  written({
    id: "pp-ceil",
    concept: "py.imports",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "pp-ceil",
    prompt: "What is the value of `batches` after this runs?",
    question: {
      kind: "number",
      code: `import math

examples = 1000
batch_size = 64
batches = math.ceil(examples / batch_size)
`,
    },
    key: { kind: "number", value: 16 },
    explanation:
      "1000 / 64 = 15.625. Fifteen batches would leave 40 examples out, so a sixteenth, smaller batch is needed: math.ceil rounds up to 16.",
    hints: ["Work out 1000 / 64.", "A final batch that is not full still counts."],
    run: { value: "batches" },
  }),
  written({
    id: "pp-bases",
    concept: "py.bases",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "pp-bases",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(hex(255))
print(bin(10))
print(int("ff", 16))
print(f"{5:08b}")
`,
    },
    key: {
      kind: "output",
      expected: `0xff
0b1010
255
00000101`,
    },
    wrong: ["ff\n1010\n255\n00000101", "0xff\n0b1010\n255\n101", "0xFF\n0b1010\n255\n00000101"],
    explanation:
      'hex and bin write a number in base 16 and base 2, with 0x and 0b in front. int("ff", 16) reads text as base 16: 15 × 16 + 15 = 255. The format 08b shows 5 in binary, padded with zeros to 8 digits.',
    hints: ["hex(255) is two hex digits, both f.", "int(text, 16) reads the text as base 16."],
  }),
  written({
    id: "pp-wrap",
    concept: "py.builtins",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "pp-wrap",
    prompt: "What is the value of `finish` after this runs?",
    question: {
      kind: "number",
      code: `start = 22
hours = 7
finish = (start + hours) % 24
`,
    },
    key: { kind: "number", value: 5 },
    explanation:
      "22 + 7 = 29 hours on a 24-hour clock. 29 = 1 × 24 + 5, so the run finishes at 5 o'clock the next morning.",
    hints: ["Add first, then take the remainder on division by 24."],
    run: { value: "finish" },
  }),
  written({
    id: "pp-fix-import",
    concept: "py.imports",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "pp-fix-import",
    prompt: "This program crashes. Read the error, then fix it with an import.",
    question: {
      kind: "code",
      fileName: "root.py",
      starterCode: `# Should print: 1.4142
print(f"{sqrt(2):.4f}")
`,
      tests: `def test_one_line():
    expect_equal(output().count("\\n"), 1)


def test_root():
    expect_equal(output(), "1.4142\\n")
`,
    },
    solution: `# Should print: 1.4142
import math

print(f"{math.sqrt(2):.4f}")
`,
    hints: [
      "Read the last line of the traceback: which name has no value?",
      "sqrt lives in the math module: import it at the top, then reach it as math.sqrt.",
    ],
  }),
  written({
    id: "pp-write-ratio",
    concept: "py.imports",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pp-fix-import",
    prompt:
      "Set `a` and `b` to the screen's ratio in simplest form, using `math.gcd`, and print it as `16:9`. Do not type 16 or 9: a different screen should give its own ratio.",
    question: {
      kind: "code",
      fileName: "ratio.py",
      starterCode: `# A 4K screen. Print its shape in simplest form, like 16:9.
width = 3840
height = 2160
`,
      tests: withTries(
        `def test_sides_unchanged():
    expect_equal((width, height), (3840, 2160))


def test_ratio_parts():
    expect_equal((a, b), (16, 9))


def test_line():
    expect_equal(output(), "16:9\\n")
`,
        [
          { set: { width: "1920", height: "1200" }, names: { a: "8", b: "5" }, prints: "8:5\n" },
          { set: { width: "1024", height: "768" }, names: { a: "4", b: "3" }, prints: "4:3\n" },
          { set: { width: "500", height: "500" }, names: { a: "1", b: "1" }, prints: "1:1\n" },
        ],
      ),
    },
    solution: `# A 4K screen. Print its shape in simplest form, like 16:9.
import math

width = 3840
height = 2160
g = math.gcd(width, height)
a = width // g
b = height // g
print(f"{a}:{b}")
`,
    hints: [
      "math.gcd(width, height) is the largest number dividing both.",
      "Divide each side by it, then print the two with a colon between.",
    ],
  }),
  written({
    id: "pp-write-circle",
    concept: "py.builtins",
    mode: "reasoning",
    difficulty: 0,
    slot: "pp-fix-import",
    prompt:
      "Set `area` to the area of the circle, πr², using `math.pi`, and print `Area: 28.27`, formatted from `area`.",
    question: {
      kind: "code",
      fileName: "circle.py",
      starterCode: `# A circle of radius 3. Work out its area, then print it to 2 places.
radius = 3
`,
      tests: withTries(
        `import math


def test_area():
    expect_close(area, math.pi * 9)


def test_line():
    expect_equal(output(), "Area: 28.27\\n")
`,
        [
          { set: { radius: "1" }, close: { area: "3.141592653589793" }, prints: "Area: 3.14\n" },
          { set: { radius: "10" }, close: { area: "314.1592653589793" }, prints: "Area: 314.16\n" },
          { set: { radius: "0.5" }, close: { area: "0.7853981633974483" }, prints: "Area: 0.79\n" },
        ],
      ),
    },
    solution: `# A circle of radius 3. Work out its area, then print it to 2 places.
import math

radius = 3
area = math.pi * radius ** 2
print(f"Area: {area:.2f}")
`,
    hints: ["math.pi is pi; radius ** 2 is the radius squared.", ":.2f keeps two places after the point."],
  }),
  written({
    id: "pp-write-finish",
    concept: "py.builtins",
    mode: "reasoning",
    difficulty: 1,
    slot: "pp-fix-import",
    prompt:
      "Set `finish_hour` and `finish_minute` to the time the run ends on a 24-hour clock, then print `Finishes at 05:25`. Turn the start time into minutes after midnight first; there are `24 * 60` minutes in a day.",
    question: {
      kind: "code",
      fileName: "finish.py",
      starterCode: `# A training run starts at 22:45 and takes 400 minutes.
start_hour = 22
start_minute = 45
run_minutes = 400
`,
      tests: withTries(
        `def test_finish_time():
    expect_equal((finish_hour, finish_minute), (5, 25))


def test_line():
    expect_equal(output(), "Finishes at 05:25\\n")
`,
        [
          {
            set: { start_hour: "9", start_minute: "0", run_minutes: "90" },
            names: { finish_hour: "10", finish_minute: "30" },
            prints: "Finishes at 10:30\n",
          },
          {
            set: { start_hour: "23", start_minute: "59", run_minutes: "1" },
            names: { finish_hour: "0", finish_minute: "0" },
            prints: "Finishes at 00:00\n",
          },
          {
            set: { start_hour: "6", start_minute: "30", run_minutes: "1500" },
            names: { finish_hour: "7", finish_minute: "30" },
            prints: "Finishes at 07:30\n",
          },
        ],
      ),
    },
    solution: `# A training run starts at 22:45 and takes 400 minutes.
start_hour = 22
start_minute = 45
run_minutes = 400

finish = (start_hour * 60 + start_minute + run_minutes) % (24 * 60)
finish_hour = finish // 60
finish_minute = finish % 60
print(f"Finishes at {finish_hour:02d}:{finish_minute:02d}")
`,
    hints: [
      "Minutes after midnight: start_hour * 60 + start_minute, plus the run.",
      "% (24 * 60) wraps past midnight; then // 60 and % 60 give the hour and minute.",
    ],
  }),
];
