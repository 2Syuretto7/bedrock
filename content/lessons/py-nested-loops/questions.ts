import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Loops inside loops, each served as written. */
export const questions = [
  written({
    id: "nl-pairs",
    concept: "py.nested-loops",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "nl-pairs",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for i in range(2):
    for j in range(3):
        print(i, j)
`,
    },
    key: { kind: "output", expected: "0 0\n0 1\n0 2\n1 0\n1 1\n1 2" },
    wrong: ["0 0\n1 1", "0 0\n1 0\n0 1\n1 1\n0 2\n1 2", "0 0\n0 1\n0 2"],
    explanation:
      "For each value of i, the inner loop runs all the way through j = 0, 1 and 2 before i moves on. So the pairs come out with j changing fastest: two passes of i, three of j each, six lines.",
    hints: ["Which loop finishes first?", "Write out the pairs for i = 0, then for i = 1."],
  }),
  written({
    id: "nl-rows",
    concept: "py.nested-loops",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "nl-rows",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for row in range(1, 4):
    line = ""
    for col in range(row):
        line = line + "*"
    print(line)
`,
    },
    key: { kind: "output", expected: "*\n**\n***" },
    wrong: ["***\n***\n***", "*\n**", "**\n***\n****"],
    explanation:
      "row takes the values 1, 2 and 3. For each, line starts empty and the inner loop adds one star per value of range(row), so the rows have 1, 2 and 3 stars.",
    hints: ["How many times does the inner loop run when row is 1? When it is 3?", "line starts empty on every row."],
  }),
  written({
    id: "nl-sums",
    concept: "py.nested-loops",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0,
    slot: "nl-rows",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for a in range(1, 4):
    row = ""
    for b in range(1, 4):
        row = row + str(a + b) + " "
    print(row)
`,
    },
    key: { kind: "output", expected: "2 3 4\n3 4 5\n4 5 6" },
    explanation:
      "Each pass of the outer loop builds one row: a stays fixed while b runs through 1, 2 and 3, and each sum is added to the row. The row is printed once the inner loop is done, so there are three rows of three.",
    hints: ["What is a on the first row? What values does b take?", "When is each row printed?"],
  }),
  written({
    id: "nl-break",
    concept: "py.nested-loops",
    mode: "reasoning",
    seconds: 150,
    difficulty: 0.5,
    slot: "nl-break",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for i in range(3):
    for j in range(3):
        if j == i:
            break
        print(i, j)
print("done")
`,
    },
    key: { kind: "output", expected: "1 0\n2 0\n2 1\ndone" },
    explanation:
      "break ends only the inner loop. When i is 0, j = 0 breaks at once. When i is 1, 1 0 prints, then j = 1 breaks. When i is 2, 2 0 and 2 1 print, then j = 2 breaks. The outer loop carries on each time.",
    hints: ["Which loop does break end?", "Work through i = 0, 1 and 2 in turn."],
  }),
  written({
    id: "nl-reset",
    concept: "py.nested-loops",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "nl-rows",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `total = 0
for i in range(3):
    count = 0
    for j in range(4):
        count = count + 1
    total = total + count
print(count, total)
`,
    },
    key: { kind: "output", expected: "4 12" },
    wrong: ["12 12", "4 4", "3 12"],
    explanation:
      "count starts again at 0 for each pass of the outer loop, so it only ever reaches 4. total is set before both loops, so it keeps growing: 4 + 4 + 4 = 12.",
    hints: ["Where is each accumulator set to 0?", "How far does count get on one pass of the outer loop?"],
  }),
  written({
    id: "nl-write-grid",
    concept: "py.nested-loops",
    mode: "reasoning",
    difficulty: 0,
    slot: "nl-write",
    prompt:
      "With two nested `for` loops, print `rows` lines, each made of `cols` copies of `#`. Build each line one character at a time with the inner loop, without multiplying text.",
    question: {
      kind: "code",
      fileName: "grid.py",
      starterCode: `rows = 3
cols = 5
`,
      tests: withTries(
        `def test_sizes_unchanged():
    expect_equal((rows, cols), (3, 5))


def test_lines():
    expect_equal(output(), "#####\\n#####\\n#####\\n")
`,
        [
          { set: { rows: "2", cols: "3" }, prints: "###\n###\n" },
          { set: { rows: "1", cols: "8" }, prints: "########\n" },
        ],
      ),
    },
    solution: `rows = 3
cols = 5
for r in range(rows):
    line = ""
    for c in range(cols):
        line = line + "#"
    print(line)
`,
    hints: [
      "The outer loop makes the rows and the inner loop fills each one.",
      "Start each line as empty text inside the outer loop, and print it after the inner loop.",
    ],
  }),
  written({
    id: "nl-write-dice",
    concept: "py.nested-loops",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nl-write",
    prompt:
      "Two dice each show 1 to 6. With two nested loops, set `ways` to how many of the 36 pairs (first, second) add up to `target`. Then print `Ways to make 7: 6` from it.",
    question: {
      kind: "code",
      fileName: "dice.py",
      starterCode: `target = 7
`,
      tests: withTries(
        `def test_target_unchanged():
    expect_equal(target, 7)


def test_ways():
    expect_equal(ways, 6)


def test_line():
    expect_equal(output(), "Ways to make 7: 6\\n")
`,
        [
          { set: { target: "2" }, names: { ways: "1" }, prints: "Ways to make 2: 1\n" },
          { set: { target: "12" }, names: { ways: "1" }, prints: "Ways to make 12: 1\n" },
          { set: { target: "9" }, names: { ways: "4" }, prints: "Ways to make 9: 4\n" },
          { set: { target: "13" }, names: { ways: "0" }, prints: "Ways to make 13: 0\n" },
        ],
      ),
    },
    solution: `target = 7
ways = 0
for first in range(1, 7):
    for second in range(1, 7):
        if first + second == target:
            ways = ways + 1
print(f"Ways to make {target}: {ways}")
`,
    hints: ["Each die runs over range(1, 7).", "Count with an accumulator set before both loops."],
  }),
  written({
    id: "nl-count",
    concept: "py.loop-counting",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "nl-count",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `for i in range(4):
    for j in range(5):
        print(i * j)
`,
    },
    key: { kind: "number", value: 20 },
    wrong: ["9", "25", "16"],
    explanation: "The outer loop makes 4 passes, and each makes 5 inner passes, so the print runs 4 × 5 = 20 times.",
    hints: ["How many passes does each loop make?", "Passes of nested loops multiply."],
    run: "lines",
  }),
  written({
    id: "nl-triangle",
    concept: "py.loop-counting",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nl-triangle",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `for i in range(6):
    for j in range(i):
        print(i, j)
`,
    },
    key: { kind: "number", value: 15 },
    wrong: ["36", "21", "30"],
    explanation:
      "The inner loop runs i times for each i from 0 to 5, so the total is 0 + 1 + 2 + 3 + 4 + 5 = 15, which is 6 × 5 ÷ 2.",
    hints: ["How many times does the inner loop run when i is 0? When i is 5?", "Add the rows."],
    run: "lines",
  }),
  written({
    id: "nl-steps",
    concept: "py.loop-counting",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "nl-count",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `for k in range(3, 20, 4):
    print(k)
`,
    },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "17"],
    explanation: "The range gives 3, 7, 11, 15 and 19: five numbers. The next would be 23, past the stop.",
    hints: ["List the numbers the range gives.", "Stop is never given."],
    run: "lines",
  }),
  written({
    id: "nl-scale",
    concept: "py.loop-counting",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "nl-triangle",
    prompt:
      "A program compares every pair of different items once, with `for i in range(n):` and `for j in range(i):` inside it. How many comparisons does it make when n is 2,000?",
    question: { kind: "number" },
    key: { kind: "number", value: 1999000 },
    explanation:
      "The inner body runs 0 + 1 + … + 1999 times, which is n(n − 1) ÷ 2 = 2000 × 1999 ÷ 2 = 1,999,000: about two million, nearly half of 2000 × 2000.",
    hints: ["How many times does the inner body run for each i?", "0 + 1 + … + (n − 1) is n(n − 1) ÷ 2."],
    check: "2000 * 1999 // 2",
  }),
  written({
    id: "nl-halving",
    concept: "py.loop-counting",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "nl-count",
    prompt: "What number does `steps` hold after this runs?",
    question: {
      kind: "number",
      code: `n = 1000
steps = 0
while n > 1:
    n = n // 2
    steps = steps + 1
`,
    },
    key: { kind: "number", value: 9 },
    explanation:
      "n goes 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1: nine halvings. Halving shrinks a number fast, so this loop makes few passes even for big n, about as many as n has binary digits.",
    hints: ["Halve, dropping any half, until you reach 1.", "Count the halvings."],
    run: { value: "steps" },
  }),
  written({
    id: "nl-write-count",
    concept: "py.loop-counting",
    mode: "reasoning",
    difficulty: 0,
    slot: "nl-write",
    prompt:
      "Add an accumulator to this program so that `passes` holds how many times the inner body runs. Then print `Passes: 28` after both loops.",
    question: {
      kind: "code",
      fileName: "passes.py",
      starterCode: `for i in range(1, 8):
    for j in range(i, 8):
        print(i, j)
`,
      tests: `def test_passes():
    expect_equal(passes, 28)


def test_last_line():
    expect_equal(output().splitlines()[-1], "Passes: 28")


def test_pairs_still_printed():
    expect_equal(len(output().splitlines()), 29)
`,
    },
    solution: `passes = 0
for i in range(1, 8):
    for j in range(i, 8):
        print(i, j)
        passes = passes + 1
print(f"Passes: {passes}")
`,
    hints: ["Set passes to 0 before both loops.", "Add 1 inside the inner loop, beside the print."],
  }),
  written({
    id: "nl-write-formula",
    concept: "py.loop-counting",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nl-write",
    prompt:
      "With `for i in range(n):` and `for j in range(i):` inside it, set `counted` to how many times the inner body runs, counting with an accumulator. Set `formula` to `n * (n - 1) // 2`. Then print both, as `45 45`.",
    question: {
      kind: "code",
      fileName: "formula.py",
      starterCode: `n = 10
`,
      tests: withTries(
        `def test_n_unchanged():
    expect_equal(n, 10)


def test_counts():
    expect_equal((counted, formula), (45, 45))


def test_line():
    expect_equal(output(), "45 45\\n")
`,
        [
          { set: { n: "4" }, names: { counted: "6", formula: "6" }, prints: "6 6\n" },
          { set: { n: "1" }, names: { counted: "0", formula: "0" }, prints: "0 0\n" },
          { set: { n: "25" }, names: { counted: "300", formula: "300" }, prints: "300 300\n" },
        ],
      ),
    },
    solution: `n = 10
counted = 0
for i in range(n):
    for j in range(i):
        counted = counted + 1
formula = n * (n - 1) // 2
print(counted, formula)
`,
    hints: ["Start counted at 0 before both loops.", "Add 1 to it inside the inner loop."],
  }),
];
