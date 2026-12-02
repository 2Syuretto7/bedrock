import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "fr-recall": {
    key: { kind: "number", value: 8 },
    explanation:
      "Multiply the front numbers and add the powers: 3.2 × 2.5 = 8, and 10⁶ × 10³ = 10⁹. So about 8 × 10⁹ bytes, which is 8 billion bytes, or 8 GB.",
  },
  "fr-share": {
    key: { kind: "expression", expected: "\\frac{3}{4}", form: "fraction" },
    explanation:
      "Sharing 3 pizzas among 4 people is 3 ÷ 4, and that is what the fraction 3/4 means. Picture it: cut each pizza into quarters and give everyone one quarter from each pizza, three quarters each.",
  },
  "fr-improper": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Divide 17 by 5: 17 = 3 × 5 + 2. So 17/5 is 3 whole ones and 2 fifths left over, 3 and 2/5. The quotient is the whole part and the remainder sits over the divisor.",
  },
  "fr-missing": {
    key: { kind: "number", value: 24 },
    explanation:
      "To turn the denominator 5 into 40 you multiply by 8. Multiply the numerator by the same 8 and the value stays the same: 3/5 = 24/40.",
  },
  "fr-simplify": {
    key: { kind: "expression", expected: "\\frac{2}{3}", form: "fraction" },
    explanation:
      "84 = 2² × 3 × 7 and 126 = 2 × 3² × 7, so gcd(84, 126) = 2 × 3 × 7 = 42. Divide both by 42: 84/126 = 2/3.",
  },
  "fr-coprime": {
    key: { kind: "number", value: 1 },
    explanation:
      "Dividing by the gcd takes out every prime factor the two numbers share. Nothing shared is left, so the new numerator and denominator have gcd 1, and no further simplifying is possible.",
  },
  "fr-lcm": {
    key: { kind: "number", value: 36 },
    explanation:
      "The jobs checkpoint together at times that are multiples of both 12 and 18. The multiples of 18 are 18, 36, 54 and so on, and the first that 12 also divides is 36. That is lcm(12, 18).",
  },
  "fr-lcm-primes": {
    key: { kind: "number", value: 840 },
    explanation:
      "84 = 2² × 3 × 7 and 120 = 2³ × 3 × 5. Take every prime at its highest power in either: 2³ × 3 × 5 × 7 = 840. Check: gcd × lcm = 12 × 840 = 10,080 = 84 × 120.",
  },
  "fr-compare": {
    key: { kind: "choice", correct: 0, options: 3 },
    explanation:
      "lcm(8, 12) = 24. 5/8 = 15/24 and 7/12 = 14/24, so 5/8 is larger, by 1/24.",
  },
  "fr-order": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "lcm(3, 8, 10) = 120. 2/3 = 80/120, 5/8 = 75/120 and 7/10 = 84/120. In order from smallest: 5/8, 2/3, 7/10.",
  },
  "fr-python": {
    key: { kind: "choice", correct: 0, options: 2 },
    run: "stdout",
    explanation:
      "Over the common denominator 15 × 11 = 165, 11/15 = 121/165 and 8/11 = 120/165. The code compares just those numerators: 11 × 11 = 121 and 8 × 15 = 120. 121 > 120, so it prints True: 11/15 is larger, by only 1/165.",
  },
});
