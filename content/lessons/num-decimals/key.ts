import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "de-recall": {
    key: { kind: "expression", expected: "\\frac{5}{6}", form: "fraction" },
    explanation: "Multiply by the reciprocal: 3/4 × 10/9 = 30/36, which simplifies to 5/6.",
  },
  "de-to-decimal": {
    key: { kind: "number", value: 0.875 },
    explanation:
      "Divide 7 by 8: 70 ÷ 8 is 8 remainder 6, 60 ÷ 8 is 7 remainder 4, 40 ÷ 8 is 5 remainder 0. So 0.875. Or: 7/8 = 875/1000, since 8 × 125 = 1000.",
  },
  "de-to-fraction": {
    key: { kind: "expression", expected: "\\frac{9}{25}", form: "fraction" },
    explanation: "0.36 is 36 hundredths, 36/100. The gcd of 36 and 100 is 4, so it simplifies to 9/25.",
  },
  "de-round": {
    key: { kind: "number", value: 0.286 },
    explanation:
      "2 ÷ 7 = 0.285714..., repeating. To 3 decimal places, keep 285 and look at the next digit, 7: that rounds the 5 up, giving 0.286.",
  },
  "de-which-stops": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Each is in simplest form, so look at the denominators. 40 = 2³ × 5 has only 2s and 5s, so 7/40 stops: it is 175/1000 = 0.175. 12 has a 3, 15 has a 3, and 21 has a 3 and a 7, so the others recur.",
  },
  "de-simplest": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "The rule is about the simplest form. 21 and 56 share the factor 7, and 21/56 = 3/8. 8 = 2³, so it stops: 0.375. The 7 in 56 cancels and never matters.",
  },
  "de-period": {
    key: { kind: "number", value: 6 },
    explanation:
      "1/7 = 0.142857142857..., and the block 142857 repeats. The long division meets the remainders 3, 2, 6, 4, 5, 1 and is then back where it started, so the block has 6 digits. Dividing by 7 can leave only 6 non-zero remainders, so it could not be longer.",
  },
  "de-digit": {
    key: { kind: "number", value: 4 },
    explanation:
      "The digits repeat in blocks of 6: 142857. 20 = 3 × 6 + 2, so after three whole blocks the 20th digit is the 2nd of the block, which is 4.",
  },
  "de-back": {
    key: { kind: "expression", expected: "\\frac{4}{11}", form: "fraction" },
    explanation:
      "Let x = 0.363636... The block has 2 digits, so 100x = 36.363636... Subtract: 99x = 36, so x = 36/99, which simplifies to 4/11.",
  },
  "de-back-late": {
    key: { kind: "expression", expected: "\\frac{1}{6}", form: "fraction" },
    explanation:
      "Let x = 0.1666... Then 10x = 1.666... and 100x = 16.666..., which have the same tail. Subtract: 90x = 15, so x = 15/90 = 1/6.",
  },
  "de-nines": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Let x = 0.999... Then 10x = 9.999..., and subtracting gives 9x = 9, so x = 1 exactly. Two different numbers have numbers between them, and there is no number between 0.999... and 1. They are one number written two ways.",
  },
  "de-binary": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "In base 2, a fraction in simplest form stops exactly when its denominator is a power of 2, the prime of base 2. 16 = 2⁴, so 3/16 = 0.0011 in binary. 10, 3 and 5 all bring in other primes.",
  },
});
