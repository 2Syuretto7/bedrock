import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Repeating with while, each served as written. */
export const questions = [
  written({
    id: "wh-step",
    concept: "py.while",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "wh-loop",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 10
while n > 3:
    print(n)
    n = n - 3
print("Go")
`,
    },
    key: { kind: "output", expected: "10\n7\n4\nGo" },
    wrong: ["10\n7\n4\n1\nGo", "7\n4\n1\nGo", "10\n7\n4"],
    explanation:
      "n is 10, then 7, then 4, and each is more than 3, so each is printed. Then n becomes 1, the check 1 > 3 is False, the loop ends, and Go prints once, after it.",
    hints: ["List the values n takes.", "The condition is checked before every pass, including the first."],
  }),
  written({
    id: "wh-lines",
    concept: "py.while",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "wh-loop",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `x = 1
while x < 100:
    print(x)
    x = x * 3
`,
    },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "100"],
    explanation:
      "x takes the values 1, 3, 9, 27 and 81, each below 100, so the body runs five times. Then x becomes 243 and the loop ends.",
    hints: ["Write down the values x takes.", "Stop when the condition first fails."],
    run: "lines",
  }),
  written({
    id: "wh-never",
    concept: "py.while",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "wh-stop",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 10
while n < 5:
    print("inside")
    n = n + 1
print("n is", n)
`,
    },
    key: { kind: "output", expected: "n is 10" },
    explanation:
      "The condition is checked before the first pass too. 10 < 5 is False straight away, so the body never runs at all, and n is still 10.",
    hints: ["Check the condition before the first pass.", "Can a while loop run zero times?"],
  }),
  written({
    id: "wh-edge",
    concept: "py.while",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "wh-stop",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `i = 1
while i <= 4:
    print(i * 10)
    i = i + 1
print("i is", i)
`,
    },
    key: { kind: "output", expected: "10\n20\n30\n40\ni is 5" },
    wrong: ["10\n20\n30\ni is 4", "10\n20\n30\n40\ni is 4", "10\n20\n30\n40\n50\ni is 5"],
    explanation:
      "The body runs for i = 1, 2, 3 and 4, since each is at most 4. The last pass makes i 5, and 5 <= 4 is False, so the loop ends with i at 5.",
    hints: ["Does the body run when i is 4?", "What value of i finally makes the condition False?"],
  }),
  written({
    id: "wh-count-digits",
    concept: "py.while",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "wh-digits",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 90210
digits = 0
while n > 0:
    n = n // 10
    digits = digits + 1
print(digits)
`,
    },
    key: { kind: "output", expected: "5" },
    wrong: ["4", "6", "90210"],
    explanation:
      "Each pass chops the last digit off n with // 10: 9021, 902, 90, 9, then 0. That is five passes, one for each digit, so digits ends at 5.",
    hints: ["What does n // 10 do to a number?", "How many passes until n reaches 0?"],
  }),
  written({
    id: "wh-euclid",
    concept: "py.while",
    mode: "reasoning",
    seconds: 165,
    difficulty: 0.5,
    slot: "wh-digits",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = 84
b = 36
while b != 0:
    r = a % b
    a = b
    b = r
    print(a, b)
print("gcd:", a)
`,
    },
    key: { kind: "output", expected: "36 12\n12 0\ngcd: 12" },
    explanation:
      "This is Euclid's algorithm. 84 % 36 is 12, so a and b become 36 and 12. 36 % 12 is 0, so they become 12 and 0. Now b is 0, the loop ends, and the gcd is 12.",
    hints: ["Work out a % b on each pass.", "The loop stops when b becomes 0."],
  }),
  written({
    id: "wh-write-powers",
    concept: "py.while",
    mode: "reasoning",
    difficulty: 0,
    slot: "wh-write",
    prompt: "With a `while` loop, print every power of 2 that is below `limit`, starting from 1, one to a line.",
    question: {
      kind: "code",
      fileName: "powers.py",
      starterCode: `limit = 50
`,
      tests: withTries(
        `def test_limit_unchanged():
    expect_equal(limit, 50)


def test_lines():
    expect_equal(output(), "1\\n2\\n4\\n8\\n16\\n32\\n")
`,
        [
          { set: { limit: "10" }, prints: "1\n2\n4\n8\n" },
          { set: { limit: "64" }, prints: "1\n2\n4\n8\n16\n32\n" },
          { set: { limit: "1" }, prints: "" },
        ],
      ),
    },
    solution: `limit = 50
power = 1
while power < limit:
    print(power)
    power = power * 2
`,
    hints: ["Start a variable at 1.", "While it is below the limit, print it and double it."],
  }),
  written({
    id: "wh-fix-edge",
    concept: "py.while",
    mode: "reasoning",
    difficulty: 0,
    slot: "wh-write",
    prompt: "This program should print the numbers 1 to 5, one to a line, but it stops at 4. Fix it.",
    question: {
      kind: "code",
      fileName: "one_to_five.py",
      starterCode: `i = 1
while i < 5:
    print(i)
    i = i + 1
`,
      tests: `def test_lines():
    expect_equal(output(), "1\\n2\\n3\\n4\\n5\\n")


def test_counter_ends_past_five():
    expect_equal(i, 6)
`,
    },
    solution: `i = 1
while i <= 5:
    print(i)
    i = i + 1
`,
    hints: ["Which value of i ends the loop too soon?", "The body should still run when i is 5."],
  }),
  written({
    id: "wh-total",
    concept: "py.accumulator",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "wh-total",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `total = 0
i = 2
while i <= 10:
    total = total + i
    i = i + 2
print(total)
`,
    },
    key: { kind: "output", expected: "30" },
    wrong: ["20", "40", "10"],
    explanation: "i takes the values 2, 4, 6, 8 and 10, and each is added to total: 2 + 4 + 6 + 8 + 10 = 30.",
    hints: ["Which values does i take?", "Add them up."],
  }),
  written({
    id: "wh-product",
    concept: "py.accumulator",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "wh-total",
    prompt: "What number does `product` hold after this runs?",
    question: {
      kind: "number",
      code: `product = 1
i = 1
while i <= 5:
    product = product * i
    i = i + 1
`,
    },
    key: { kind: "number", value: 120 },
    wrong: ["24", "720", "0"],
    explanation:
      "product starts at 1, the value that leaves a product unchanged, and is multiplied by 1, 2, 3, 4 and 5 in turn: 1 × 2 × 3 × 4 × 5 = 120.",
    hints: ["Which values of i does the body see?", "Multiply them together."],
    run: { value: "product" },
  }),
  written({
    id: "wh-count-vowels",
    concept: "py.accumulator",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "wh-total",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "education"
i = 0
vowels = 0
while i < len(word):
    if word[i] in "aeiou":
        vowels = vowels + 1
    i = i + 1
print(vowels)
`,
    },
    key: { kind: "output", expected: "5" },
    wrong: ["4", "6", "9"],
    explanation:
      "i runs over every index of education, 0 to 8, and the counter goes up for each vowel: e, u, a, i and o. That is 5.",
    hints: ["Which letters of education are vowels?", "The counter goes up once for each."],
  }),
  written({
    id: "wh-reset",
    concept: "py.accumulator",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "wh-reset",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `i = 1
while i <= 4:
    total = 0
    total = total + i
    i = i + 1
print(total)
`,
    },
    key: { kind: "output", expected: "4" },
    explanation:
      "total is set back to 0 at the start of every pass, so each pass throws away what came before. After the last pass it holds only 0 + 4. The starting value belongs before the loop.",
    hints: ["Where is total set to 0?", "What does total hold after the last pass?"],
  }),
  written({
    id: "wh-backwards",
    concept: "py.accumulator",
    mode: "reasoning",
    seconds: 135,
    difficulty: 0.5,
    slot: "wh-total",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "stressed"
backwards = ""
i = 0
while i < len(word):
    backwards = word[i] + backwards
    i = i + 1
print(backwards)
`,
    },
    key: { kind: "output", expected: "desserts" },
    explanation:
      "Each letter is put in front of what has been built so far, so the first letter ends up last: the text is built in reverse. stressed backwards is desserts.",
    hints: ["Is each letter added at the front or at the back?", "Try the first three passes by hand."],
  }),
  written({
    id: "wh-double",
    concept: "py.accumulator",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "wh-until",
    prompt:
      "Money grows by 7 per cent a year. With a `while` loop, set `years` to the number of whole years 1,000 rupees takes to reach at least 2,000, then print `Doubled after 11 years` from it.",
    question: {
      kind: "code",
      fileName: "double.py",
      starterCode: `amount = 1000.0
rate = 0.07
`,
      tests: withTries(
        `def test_rate_unchanged():
    expect_equal(rate, 0.07)


def test_years():
    expect_equal(years, 11)


def test_line():
    expect_equal(output(), "Doubled after 11 years\\n")
`,
        [
          { set: { rate: "0.1" }, names: { years: "8" }, prints: "Doubled after 8 years\n" },
          { set: { rate: "1.0" }, names: { years: "1" }, prints: "Doubled after 1 years\n" },
          { set: { rate: "0.02" }, names: { years: "36" }, prints: "Doubled after 36 years\n" },
        ],
      ),
    },
    solution: `amount = 1000.0
rate = 0.07
years = 0
while amount < 2000:
    amount = amount * (1 + rate)
    years = years + 1
print(f"Doubled after {years} years")
`,
    hints: [
      "Count the years in an accumulator that starts at 0.",
      "Each pass, grow the amount by the multiplier 1 + rate and add 1 to the count.",
      "Keep going while the amount is below 2000.",
    ],
  }),
  written({
    id: "wh-write-squares",
    concept: "py.accumulator",
    mode: "reasoning",
    difficulty: 0,
    slot: "wh-write",
    prompt: "With a `while` loop, set `total` to 1² + 2² + … + n², then print `Sum of squares: 385` from it.",
    question: {
      kind: "code",
      fileName: "squares.py",
      starterCode: `n = 10
`,
      tests: withTries(
        `def test_n_unchanged():
    expect_equal(n, 10)


def test_total():
    expect_equal(total, 385)


def test_line():
    expect_equal(output(), "Sum of squares: 385\\n")
`,
        [
          { set: { n: "3" }, names: { total: "14" }, prints: "Sum of squares: 14\n" },
          { set: { n: "1" }, names: { total: "1" }, prints: "Sum of squares: 1\n" },
          { set: { n: "0" }, names: { total: "0" }, prints: "Sum of squares: 0\n" },
        ],
      ),
    },
    solution: `n = 10
total = 0
i = 1
while i <= n:
    total = total + i * i
    i = i + 1
print(f"Sum of squares: {total}")
`,
    hints: [
      "Start total at 0 and a counter at 1, before the loop.",
      "Each pass, add the counter squared, then add 1 to the counter.",
    ],
  }),
];
