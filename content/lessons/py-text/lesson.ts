import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-text",
  title: "Text and f-strings",
  dek: "Strings in depth: joining and repeating them, turning text into numbers and back, and printing numbers exactly the way you want with f-strings.",
  minutes: 50,
  teaches: [
    {
      id: "py.strings",
      title: "Strings: quotes, escapes, joining, repeating and len",
    },
    { id: "py.conversion", title: "Converting between text and numbers" },
    { id: "py.f-strings", title: "f-strings and number formats" },
  ],
  requires: ["py.variables", "py.assignment", "py.int-float"],
  revisits: ["py.tracing", "num.integers"],
  tries: [
    {
      id: "tx-try-log",
      fileName: "log.py",
      code: 'step = 1200\nloss = 2.314159\nprint(f"step {step} | loss {loss:.3f}")\n',
    },
  ],
  questions: [
    {
      id: "tx-recall",
      kind: "output",
      code: "x = 4\ny = x\nx += 3\nprint(x, y)\n",
    },
    {
      id: "tx-escape",
      kind: "output",
      code: 'print("first\\nsecond")\nprint("It\'s 9 o\'clock")\n',
    },
    {
      id: "tx-join",
      kind: "output",
      code: 'a = "ab"\nb = "cd"\nprint(a + b, a * 3)\nprint(len(a + b) * 2)\n',
    },
    {
      id: "tx-type-error",
      kind: "choice",
      options: [
        "It prints `Loss: 2.31`",
        "It prints `Loss:2.31`",
        "It stops with `TypeError`",
        "It stops with `ValueError`",
      ],
      code: 'loss = 2.31\nprint("Loss: " + loss)\n',
    },
    {
      id: "tx-convert",
      kind: "output",
      code: 'print(int("42") + 1)\nprint(int(3.99))\nprint(int(-3.99))\nprint(str(7) + str(7))\n',
    },
    {
      id: "tx-value-error",
      kind: "choice",
      options: [
        "It prints `2`",
        "It prints `2.5`",
        "It prints `3`",
        "It stops with `ValueError`",
      ],
      code: 'print(int("2.5"))\n',
    },
    {
      id: "tx-fstring",
      kind: "output",
      code: 'step = 1200\nloss = 2.314159\nprint(f"step {step} loss {loss:.3f}")\nprint(f"{1234567:,}")\n',
    },
    {
      id: "tx-write-banner",
      kind: "code",
      fileName: "banner.py",
      starterCode:
        '# A line of 20 = signs, the title, and another line of 20.\nprint("Training report")\n',
      tests: `def test_three_lines():
    expect_equal(output().count("\\n"), 3)


def test_banner():
    line = "=" * 20
    expect_equal(output(), line + "\\nTraining report\\n" + line + "\\n")
`,
    },
    {
      id: "tx-write-log",
      kind: "code",
      fileName: "log_line.py",
      starterCode:
        "step = 300\nloss = 1.98765\nlr = 0.0003\nprint(step, loss, lr)\n",
      tests: `def test_values_unchanged():
    expect_equal((step, loss, lr), (300, 1.98765, 0.0003))


def test_log_line():
    expect_equal(output(), "step 300 | loss 1.988 | lr 3.0e-04\\n")
`,
    },
    {
      id: "tx-write-receipt",
      kind: "code",
      fileName: "receipt.py",
      starterCode: "price = 1499.5\nquantity = 3\ntotal = 0\nprint(total)\n",
      tests: `def test_total():
    expect_close(total, 4498.5)


def test_receipt_line():
    expect_equal(output(), "Total: ₹4,498.50\\n")
`,
    },
    {
      id: "tx-write-parse",
      kind: "code",
      fileName: "parse.py",
      starterCode:
        '# Read from a settings file, so both are text.\ncount_text = "42"\nrate_text = "0.5"\nresult = 0\nprint(result)\n',
      tests: `def test_result_is_a_number():
    expect_equal(type(result), float)


def test_result():
    expect_close(result, 21.0)
`,
    },
  ],
});
