import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "laws-recall": {
    key: { kind: "number", value: 5 },
    explanation: "Subtracting −8 adds 8: −3 − (−8) = −3 + 8 = 5.",
  },
  "laws-99": {
    key: { kind: "number", value: 4653 },
    explanation: "47 × 99 = 47 × (100 − 1) = 4700 − 47 = 4653, by the distributive law.",
  },
  "laws-25": {
    key: { kind: "number", value: 900 },
    explanation: "36 = 4 × 9, so 25 × 36 = 25 × (4 × 9) = (25 × 4) × 9 = 100 × 9 = 900, by the associative law.",
  },
  "laws-expand": {
    key: { kind: "expression", expected: "6a-15", form: "expanded" },
    explanation: "The distributive law multiplies each term in the bracket by 3: 3 × 2a − 3 × 5 = 6a − 15.",
  },
  "laws-which-law": {
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Multiplying (−1) by the sum 1 + (−1) and splitting it into (−1) × 1 + (−1) × (−1) is the distributive law, a(b + c) = ab + ac, with a = −1, b = 1 and c = −1.",
  },
  "laws-order": {
    key: { kind: "number", value: 10 },
    explanation: "Powers first: 4² = 16. Then multiplication and division: 2 × 3 = 6 and 16 ÷ 2 = 8. Then from the left: 8 − 6 + 8 = 10.",
  },
  "laws-squares": {
    key: { kind: "number", value: 0 },
    explanation: "−3² means −(3²) = −9, because the power comes before the minus sign. (−3)² = 9. So the sum is −9 + 9 = 0.",
  },
  "laws-associative": {
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "(ab)c = a(bc) for all numbers. The others fail: (8 − 4) − 2 = 2 but 8 − (4 − 2) = 6; (8 ÷ 4) ÷ 2 = 1 but 8 ÷ (4 ÷ 2) = 4; (2³)² = 64 but 2^(3²) = 512.",
  },
  "laws-python": {
    key: { kind: "output", expected: "2\n512\n64\n2.0" },
    explanation:
      "Subtraction and division go from the left: (8 − 4) − 2 = 2 and (100 / 10) / 5 = 2.0, a float because of /. Powers go from the right, so 2 ** 3 ** 2 is 2 ** 9 = 512, while the brackets make (2 ** 3) ** 2 = 8 ** 2 = 64.",
  },
});
