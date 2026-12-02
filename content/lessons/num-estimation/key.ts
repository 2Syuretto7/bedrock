import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "est-recall": {
    key: { kind: "number", value: 12 },
    explanation: "84 mod 36 = 12, and 36 mod 12 = 0, so the gcd is 12. From the primes: 84 = 2² × 3 × 7 and 36 = 2² × 3², which share 2² × 3 = 12.",
  },
  "est-sigfig": {
    key: { kind: "number", value: 0.0034 },
    explanation:
      "The first significant figure is the 3, the first digit that is not zero. Keep two, 3 and 4, and look at the next digit, 1: it is less than 5, so round down to 0.0034.",
  },
  "est-exponent": {
    key: { kind: "number", value: -4 },
    explanation: "0.00052 = 5.2 × 0.0001, and 0.0001 = 10⁻⁴. So 0.00052 = 5.2 × 10⁻⁴.",
  },
  "est-product": {
    key: { kind: "number", value: 10 },
    explanation:
      "Multiply the numbers and add the powers: 3 × 4 = 12 and 4 + 5 = 9, so the product is 12 × 10⁹. But 12 is not below 10, so write it as 1.2 × 10, which makes 1.2 × 10¹⁰.",
  },
  "est-gpu": {
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "7 × 10⁹ parameters × 2 bytes = 14 × 10⁹ bytes. Giga means 10⁹, so that is 14 GB, which fits on a 24 GB GPU, with room for little else.",
  },
  "est-python": {
    key: { kind: "output", expected: "46000\n5.2e-04\n14000000000.0" },
    explanation:
      "round with −3 digits rounds to the nearest thousand: 46000. The format .1e shows scientific notation with one digit after the point. 7e9 is a float, so the product is a float, and Python prints floats this size in full.",
  },
  "est-year": {
    key: { kind: "number", value: 7 },
    explanation:
      "365 × 24 × 3600 ≈ 400 × 20 × 4000 = 32,000,000, about 3 × 10⁷. The exact number is 31,536,000, so the nearest power of ten is 10⁷.",
  },
  "est-prime": {
    key: { kind: "number", value: 300 },
    explanation:
      "2¹⁰⁰⁰ is 100 copies of 2¹⁰ multiplied together. Each is about 10³, so the product is about 10³ × 10³ × … × 10³ with 100 factors: 10³⁰⁰.",
  },
  "est-error": {
    key: { kind: "number", value: 5, tolerance: 0.5 },
    explanation:
      "The absolute error is |30,000,000 − 31,536,000| = 1,536,000. Divided by the true value, 31,536,000, that is about 0.049, or 5 per cent.",
  },
});
