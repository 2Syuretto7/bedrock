import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "fa-recall": {
    key: { kind: "number", value: 60 },
    explanation: "15 = 3 × 5 and 20 = 2² × 5. Take each prime at its highest power: 2² × 3 × 5 = 60.",
  },
  "fa-add": {
    key: { kind: "expression", expected: "\\frac{17}{12}", form: "fraction" },
    explanation: "lcm(3, 4) = 12. 2/3 = 8/12 and 3/4 = 9/12, so the sum is 17/12, which is 1 and 5/12.",
  },
  "fa-subtract": {
    key: { kind: "expression", expected: "\\frac{2}{15}", form: "fraction" },
    explanation: "lcm(6, 10) = 30. 5/6 = 25/30 and 7/10 = 21/30, so the difference is 4/30, which simplifies to 2/15.",
  },
  "fa-wrong": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Adding a positive amount to 1/2 must give more than 1/2, and 2/5 is less, so the answer cannot be right. Adding tops and bottoms adds pieces of different sizes. The right sum is 3/6 + 2/6 = 5/6.",
  },
  "fa-mixed": {
    key: { kind: "expression", expected: "\\frac{25}{6}", form: "fraction" },
    explanation: "2 and 1/2 is 5/2, and 1 and 2/3 is 5/3. Over 6: 15/6 + 10/6 = 25/6, which is 4 and 1/6.",
  },
  "fa-negative": {
    key: { kind: "expression", expected: "-\\frac{5}{12}", form: "fraction" },
    explanation: "Over 12: 3/12 − 8/12 = −5/12. Taking away more than you have goes below zero, as on the number line.",
  },
  "fa-multiply": {
    key: { kind: "expression", expected: "\\frac{1}{6}", form: "fraction" },
    explanation:
      "Multiply straight across: 4 × 3 over 9 × 8 is 12/72, which is 1/6. Cancelling first is quicker: 4 with 8 leaves 1/2, and 3 with 9 leaves 1/3, so 1/3 × 1/2 = 1/6.",
  },
  "fa-of": {
    key: { kind: "number", value: 144 },
    explanation: "Of means times. A fifth of 240 is 48, so three fifths is 3 × 48 = 144.",
  },
  "fa-divide": {
    key: { kind: "expression", expected: "\\frac{6}{5}", form: "fraction" },
    explanation: "Multiply by the reciprocal: 3/4 × 8/5 = 24/20 = 6/5. Check: 6/5 × 5/8 = 30/40 = 3/4.",
  },
  "fa-how-many": {
    key: { kind: "number", value: 16 },
    explanation:
      "How many 3/8 are there in 6 is 6 ÷ 3/8 = 6 × 8/3 = 48/3 = 16. Check: 16 bottles of 3/8 litre hold 48/8 = 6 litres.",
  },
  "fa-python": {
    key: { kind: "output", expected: "17/12\n6/5\n1.4166666666666665" },
    explanation:
      "Fractions give the exact answers you found by hand. With floats, 2/3 and 3/4 become decimals first, and 2/3 is rounded, so the sum is a float near 1.41666..., with its last digit off.",
  },
});
