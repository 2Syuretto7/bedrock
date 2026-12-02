import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "div-recall": {
    key: { kind: "number", value: 300 },
    explanation: "12 × 25 = 3 × (4 × 25) = 3 × 100 = 300, regrouping with the associative law.",
  },
  "div-remainder": {
    key: { kind: "number", value: 2 },
    explanation: "14 × 7 = 98 is the largest multiple of 7 that fits in 100, so 100 = 14 × 7 + 2 and the remainder is 2.",
  },
  "div-negative": {
    key: { kind: "number", value: 3 },
    explanation:
      "The remainder must satisfy 0 ≤ r < 5. The largest multiple of 5 at or below −17 is −20 = (−4) × 5, so −17 = (−4) × 5 + 3 and r = 3.",
  },
  "div-digit-sum": {
    key: { kind: "number", value: 4 },
    explanation:
      "A number leaves the same remainder on division by 9 as its digit sum. 8 + 3 + 7 + 4 = 22, and 22 = 2 × 9 + 4, so the remainder is 4.",
  },
  "div-missing-digit": {
    key: { kind: "number", value: 5 },
    explanation: "The digit sum is 4 + d + 7 + 2 = 13 + d, which must be a multiple of 9. The only digit that works is d = 5, making 18.",
  },
  "div-clock": {
    key: { kind: "number", value: 1 },
    explanation: "Only the remainder of the total on division by 12 matters: 9 + 100 = 109 = 9 × 12 + 1. So it shows 1 o'clock.",
  },
  "div-last-digit": {
    key: { kind: "number", value: 1 },
    explanation:
      "The last digit is the remainder mod 10, and remainders multiply: the last digits of 7, 7², 7³, 7⁴ are 7, 9, 3, 1, then the cycle repeats every 4. 100 is a multiple of 4, so 7¹⁰⁰ ends in 1.",
  },
  "div-identity": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "This is the division theorem itself: a = qb + r, with q = a // b and r = a % b. Python guarantees it for every int a and every int b that is not 0.",
  },
  "div-python": {
    key: { kind: "output", expected: "-4 1\n(14, 2)" },
    explanation:
      "Python keeps 0 ≤ r < 2, so −7 = (−4) × 2 + 1: the quotient is −4 and the remainder 1. `divmod` returns both at once, the quotient and the remainder of 100 by 7.",
  },
});
