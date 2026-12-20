import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Text and f-strings, each served as written. */
export const questions = [
  written({
    id: "tx-escape",
    concept: "py.strings",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tx-escape",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("first\\nsecond")
print("It's 9 o'clock")
`,
    },
    key: {
      kind: "output",
      expected: `first
second
It's 9 o'clock`,
    },
    wrong: ["first\\nsecond\nIt's 9 o'clock", "first second\nIt's 9 o'clock", "first\nsecond\nIts 9 oclock"],
    explanation:
      "`\\n` inside a string is one character, a new line, so the first print shows two lines. The second string is in double quotes, so the single quotes inside it are ordinary characters.",
    hints: ["\\n is a single character: a line break.", "Single quotes inside double quotes are just characters."],
  }),
  written({
    id: "tx-join",
    concept: "py.strings",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tx-join",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = "ab"
b = "cd"
print(a + b, a * 3)
print(len(a + b) * 2)
`,
    },
    key: {
      kind: "output",
      expected: `abcd ababab
8`,
    },
    wrong: ["abcd ababab\n4", "abcd ab ab ab\n8", "abcdababab\n8"],
    explanation:
      "+ joins strings end to end, and * repeats one, so a * 3 is ababab. a + b has 4 characters, and 4 × 2 = 8.",
    hints: ["+ joins, * repeats.", "How many characters are in a + b?"],
  }),
  written({
    id: "tx-type-error",
    concept: "py.conversion",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "tx-type-error",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: [
        "It prints `Loss: 2.31`",
        "It prints `Loss:2.31`",
        "It stops with `TypeError`",
        "It stops with `ValueError`",
      ],
      code: `loss = 2.31
print("Loss: " + loss)
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "+ between a string and a float has no meaning to Python: join text, or add numbers? It refuses with TypeError. Convert first, with str(loss), or use an f-string.",
    hints: ["What is the type of loss?", "Can + join text to a number?"],
    run: "error",
  }),
  written({
    id: "tx-convert",
    concept: "py.conversion",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "tx-convert",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(int("42") + 1)
print(int(3.99))
print(int(-3.99))
print(str(7) + str(7))
`,
    },
    key: {
      kind: "output",
      expected: `43
3
-3
77`,
    },
    wrong: ["43\n4\n-4\n77", "43\n3\n-4\n77", "43\n3\n-3\n14"],
    explanation:
      'int("42") reads the text as a number, so 42 + 1 = 43. int of a float drops the fraction, moving towards zero, so 3.99 becomes 3 and −3.99 becomes −3, unlike //, which rounds down. str(7) + str(7) joins two strings: 77.',
    hints: ["int() of a float moves towards zero.", "str(7) is text, so + joins."],
  }),
  written({
    id: "tx-value-error",
    concept: "py.conversion",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "tx-convert",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: ["It prints `2`", "It prints `2.5`", "It prints `3`", "It stops with `ValueError`"],
      code: `print(int("2.5"))
`,
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      'int() reads text only when it is written as a whole number. "2.5" is not, so Python stops with ValueError rather than guess. float("2.5") would work.',
    hints: ['Is "2.5" written as a whole number?'],
    run: "error",
  }),
  written({
    id: "tx-fstring",
    concept: "py.f-strings",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "tx-fstring",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `step = 1200
loss = 2.314159
print(f"step {step} loss {loss:.3f}")
print(f"{1234567:,}")
`,
    },
    key: {
      kind: "output",
      expected: `step 1200 loss 2.314
1,234,567`,
    },
    explanation:
      "`.3f` shows the float with 3 digits after the point, rounding 2.314159 to 2.314. `,` puts commas between groups of three digits.",
    hints: [".3f rounds to 3 digits after the point.", ", groups the digits in threes."],
  }),
  written({
    id: "tx-write-banner",
    concept: "py.strings",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "tx-write-banner",
    prompt:
      "Print a banner: a line of exactly 20 equals signs, then `Training report`, then another line of 20. Do not type twenty signs: let `*` do it.",
    question: {
      kind: "code",
      fileName: "banner.py",
      starterCode: `# A line of 20 = signs, the title, and another line of 20.
print("Training report")
`,
      tests: `def test_three_lines():
    expect_equal(output().count("\\n"), 3)


def test_banner():
    line = "=" * 20
    expect_equal(output(), line + "\\nTraining report\\n" + line + "\\n")
`,
    },
    solution: `line = "=" * 20
print(line)
print("Training report")
print(line)
`,
    hints: ['A string times a number repeats it: "=" * 20.', "Keep the line in a variable so you can print it twice."],
  }),
  written({
    id: "tx-write-log",
    concept: "py.f-strings",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "tx-write-banner",
    prompt:
      "Print the log line `step 300 | loss 1.988 | lr 3.0e-04` with a single f-string, built from the variables. Keep the variables as they are.",
    question: {
      kind: "code",
      fileName: "log_line.py",
      starterCode: `step = 300
loss = 1.98765
lr = 0.0003
print(step, loss, lr)
`,
      tests: withTries(
        `def test_values_unchanged():
    expect_equal((step, loss, lr), (300, 1.98765, 0.0003))


def test_log_line():
    expect_equal(output(), "step 300 | loss 1.988 | lr 3.0e-04\\n")
`,
        [
          { set: { step: "12", loss: "0.5", lr: "0.01" }, prints: "step 12 | loss 0.500 | lr 1.0e-02\n" },
          { set: { step: "4000", loss: "2.31049", lr: "0.00025" }, prints: "step 4000 | loss 2.310 | lr 2.5e-04\n" },
        ],
      ),
    },
    solution: `step = 300
loss = 1.98765
lr = 0.0003
print(f"step {step} | loss {loss:.3f} | lr {lr:.1e}")
`,
    hints: [
      "Write the line as it should look, with each value in braces.",
      ":.3f keeps three places after the point, and :.1e gives scientific notation.",
    ],
  }),
  written({
    id: "tx-write-receipt",
    concept: "py.f-strings",
    mode: "reasoning",
    difficulty: 1,
    slot: "tx-write-banner",
    prompt:
      "Set `total` to the price times the quantity, then print `Total: ₹4,498.50`, formatted from `total` with commas and two decimal places.",
    question: {
      kind: "code",
      fileName: "receipt.py",
      starterCode: `price = 1499.5
quantity = 3
total = 0
print(total)
`,
      tests: withTries(
        `def test_total():
    expect_close(total, 4498.5)


def test_receipt_line():
    expect_equal(output(), "Total: ₹4,498.50\\n")
`,
        [
          { set: { price: "20.0", quantity: "2" }, close: { total: "40.0" }, prints: "Total: ₹40.00\n" },
          {
            set: { price: "12345.678", quantity: "10" },
            close: { total: "123456.78" },
            prints: "Total: ₹123,456.78\n",
          },
        ],
      ),
    },
    solution: `price = 1499.5
quantity = 3
total = price * quantity
print(f"Total: ₹{total:,.2f}")
`,
    hints: ["total is price times quantity.", ":,.2f gives commas and two places after the point."],
  }),
  written({
    id: "tx-write-parse",
    concept: "py.conversion",
    mode: "reasoning",
    difficulty: 0,
    slot: "tx-write-banner",
    prompt:
      "The two settings arrived as text. Set `result` to the count times the rate, as a number. It should be a float.",
    question: {
      kind: "code",
      fileName: "parse.py",
      starterCode: `# Read from a settings file, so both are text.
count_text = "42"
rate_text = "0.5"
result = 0
print(result)
`,
      tests: withTries(
        `def test_result_is_a_number():
    expect_equal(type(result), float)


def test_result():
    expect_close(result, 21.0)
`,
        [
          { set: { count_text: '"10"', rate_text: '"0.25"' }, close: { result: "2.5" }, prints: "2.5\n" },
          { set: { count_text: '"3"', rate_text: '"2"' }, close: { result: "6.0" }, prints: "6.0\n" },
        ],
      ),
    },
    solution: `# Read from a settings file, so both are text.
count_text = "42"
rate_text = "0.5"
result = int(count_text) * float(rate_text)
print(result)
`,
    hints: [
      "Both values are text: convert each before multiplying.",
      "int reads a whole number, float reads one with a point.",
    ],
  }),
];
