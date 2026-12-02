import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "pr-recall": {
    key: { kind: "number", value: 8 },
    explanation: "The digit sum of 2,024 is 2 + 0 + 2 + 4 = 8, and a number leaves the same remainder on division by 9 as its digit sum.",
  },
  "pr-which-prime": {
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "51 = 3 × 17, 57 = 3 × 19 and 91 = 7 × 13. 61 is not divisible by 2, 3, 5 or 7, and 8 × 8 = 64 is already past it, so 61 is prime.",
  },
  "pr-test-limit": {
    key: { kind: "number", value: 13 },
    explanation:
      "14 × 14 = 196 and 15 × 15 = 225, so the square root of 211 is between 14 and 15. If 211 had a divisor, one of the pair would be at most 14, and the largest prime up to 14 is 13.",
  },
  "pr-largest-factor": {
    key: { kind: "number", value: 13 },
    explanation: "1001 = 7 × 143, and 143 = 11 × 13. So 1001 = 7 × 11 × 13, and the largest prime factor is 13.",
  },
  "pr-divisors": {
    key: { kind: "number", value: 12 },
    explanation:
      "72 = 2³ × 3². A divisor takes 0, 1, 2 or 3 twos (4 choices) and 0, 1 or 2 threes (3 choices), so there are 4 × 3 = 12 divisors.",
  },
  "pr-euclid-number": {
    key: { kind: "number", value: 211 },
    explanation: "Multiplication comes before addition: 2 × 3 × 5 × 7 = 210, and 210 + 1 = 211. It leaves remainder 1 on division by each of 2, 3, 5 and 7.",
  },
  "pr-gcd": {
    key: { kind: "number", value: 18 },
    explanation: "252 mod 198 = 54, 198 mod 54 = 36, 54 mod 36 = 18, and 36 mod 18 = 0. The last remainder that is not 0 is 18.",
  },
  "pr-why-euclid": {
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "If d divides a and b, it divides a − qb, which is r. If d divides b and r, it divides qb + r, which is a. So the two pairs have exactly the same common divisors, and the same greatest one.",
  },
  "pr-ratio": {
    key: { kind: "number", value: 4 },
    explanation:
      "Euclid: 4032 mod 3024 = 1008, and 3024 mod 1008 = 0, so the gcd is 1008. Dividing both by it gives 4032 : 3024 = 4 : 3.",
  },
  "pr-python": {
    key: { kind: "output", expected: "147\n21\n0" },
    explanation:
      "1071 = 2 × 462 + 147, 462 = 3 × 147 + 21 and 147 = 7 × 21 + 0. These are the steps of Euclid's algorithm, so gcd(1071, 462) = 21.",
  },
});
