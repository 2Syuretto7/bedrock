import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "tx-recall": {
    key: { kind: "output", expected: "7 4" },
    explanation: "`y = x` gives y the value 4. Then `x += 3` makes x refer to 7, and y keeps its 4.",
  },
  "tx-join": {
    key: { kind: "output", expected: "abcd ababab\n8" },
    explanation: "+ joins strings end to end, and * repeats one, so a * 3 is ababab. a + b has 4 characters, and 4 × 2 = 8.",
  },
  "tx-escape": {
    key: { kind: "output", expected: "first\nsecond\nIt's 9 o'clock" },
    explanation:
      "`\\n` inside a string is one character, a new line, so the first print shows two lines. The second string is in double quotes, so the single quotes inside it are ordinary characters.",
  },
  "tx-type-error": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation:
      "+ between a string and a float has no meaning to Python: join text, or add numbers? It refuses with TypeError. Convert first, with str(loss), or use an f-string.",
  },
  "tx-convert": {
    key: { kind: "output", expected: "43\n3\n-3\n77" },
    explanation:
      "int(\"42\") reads the text as a number, so 42 + 1 = 43. int of a float drops the fraction, moving towards zero, so 3.99 becomes 3 and −3.99 becomes −3, unlike //, which rounds down. str(7) + str(7) joins two strings: 77.",
  },
  "tx-fstring": {
    key: { kind: "output", expected: "step 1200 loss 2.314\n1,234,567" },
    explanation: "`.3f` shows the float with 3 digits after the point, rounding 2.314159 to 2.314. `,` puts commas between groups of three digits.",
  },
  "tx-value-error": {
    key: { kind: "choice", correct: 3, options: 4 },
    run: "error",
    explanation:
      "int() reads text only when it is written as a whole number. \"2.5\" is not, so Python stops with ValueError rather than guess. float(\"2.5\") would work.",
  },
  "tx-write-banner": { solution: 'line = "=" * 20\nprint(line)\nprint("Training report")\nprint(line)\n' },
  "tx-write-log": {
    solution: 'step = 300\nloss = 1.98765\nlr = 0.0003\nprint(f"step {step} | loss {loss:.3f} | lr {lr:.1e}")\n',
  },
  "tx-write-receipt": {
    solution: 'price = 1499.5\nquantity = 3\ntotal = price * quantity\nprint(f"Total: ₹{total:,.2f}")\n',
  },
  "tx-write-parse": {
    solution:
      '# Read from a settings file, so both are text.\ncount_text = "42"\nrate_text = "0.5"\nresult = int(count_text) * float(rate_text)\nprint(result)\n',
  },
});
