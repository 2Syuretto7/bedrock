import "server-only";
import type { AnswerKey } from "@/engine/assess/answers";

/**
 * Answers to the sample lesson's questions, kept on the server: the page
 * sends the learner's answer here to be marked, and the explanation comes
 * back only once it is right.
 */
export const MEAN_KEYS: Record<string, { key: AnswerKey; explanation: string }> = {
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
    explanation:
      "sum([]) is 0 and len([]) is 0, and dividing by zero stops Python with ZeroDivisionError. So your mean must check for an empty list before it divides.",
  },
};
