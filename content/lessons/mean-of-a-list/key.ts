import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "mean-share": {
    key: { kind: "number", value: 6 },
    explanation: "Together they have 2 + 7 + 9 = 18 sweets, and 18 shared between 3 friends is 6 each.",
  },
  "mean-formula": {
    key: { kind: "expression", expected: "\\frac{a+b+c}{3}" },
    explanation: "Their sum is a + b + c, and there are three of them, so the mean is (a + b + c) / 3.",
  },
  "mean-missing": {
    key: { kind: "number", value: 6 },
    explanation: "Three numbers with a mean of 6 add up to 3 × 6 = 18. So 4 + 8 + x = 18, and x = 6.",
  },
  "mean-print": {
    key: { kind: "choice", correct: 1, options: 4 },
    run: "stdout",
    explanation:
      "sum(xs) is 15 and len(xs) is 3. In Python 3, / always gives a float, even when the division is exact, so it prints 5.0.",
  },
  "mean-outlier": {
    key: { kind: "number", value: 26.5 },
    explanation:
      "1 + 2 + 3 + 100 = 106, and 106 ÷ 4 = 26.5. Three of the four numbers are below 4, yet one large value drags the mean far above them.",
  },
  "mean-empty": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation:
      "sum([]) is 0 and len([]) is 0, and dividing by zero stops Python with ZeroDivisionError. So your mean must check for an empty list before it divides.",
  },
  "lab-mean": {
    solution: `def mean(xs):
    """Return the arithmetic mean of the numbers in xs."""
    if not xs:
        raise ValueError("the mean of an empty list is undefined")
    return sum(xs) / len(xs)


print(mean([2, 4, 9]))
`,
  },
  "lab-running-mean": {
    solution: `def running_mean(xs):
    """Return a list whose item i is the mean of xs[0] up to xs[i]."""
    out = []
    total = 0
    for i, x in enumerate(xs):
        total += x
        out.append(total / (i + 1))
    return out


print(running_mean([2, 4, 9]))
`,
  },
});
