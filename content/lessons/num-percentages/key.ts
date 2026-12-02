import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "pc-recall": {
    key: { kind: "number", value: 900 },
    explanation: "3 + 5 = 8 parts, so one part is ₹2,400 ÷ 8 = ₹300. The smaller share is 3 parts: ₹900.",
  },
  "pc-to-fraction": {
    key: { kind: "expression", expected: "\\frac{7}{20}", form: "fraction" },
    explanation: "35% is 35/100. The gcd of 35 and 100 is 5, so it simplifies to 7/20.",
  },
  "pc-left": {
    key: { kind: "number", value: 37.5 },
    explanation:
      "Spent: 3/8 + 1/4 = 3/8 + 2/8 = 5/8. Left: 1 − 5/8 = 3/8. As a percentage, 3/8 × 100 = 37.5%.",
  },
  "pc-sixth": {
    key: { kind: "number", value: 16.7 },
    explanation:
      "1/6 × 100 = 100/6 = 16.666..., recurring, because 6 has the prime 3. To 1 decimal place that is 16.7%.",
  },
  "pc-of": {
    key: { kind: "number", value: 441 },
    explanation: "10% of 2,450 is 245 and 1% is 24.5, so 8% is 196. Then 18% is 245 + 196 = 441. Or 0.18 × 2,450 = 441.",
  },
  "pc-change": {
    key: { kind: "number", value: 16 },
    explanation:
      "The loss fell by 2.5 − 2.1 = 0.4. As a share of where it started, 0.4 ÷ 2.5 = 0.16, which is a 16% decrease.",
  },
  "pc-points": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "92 − 80 = 12, so accuracy rose by 12 percentage points. As a change relative to where it started, 12 ÷ 80 = 0.15, a 15 per cent rise. The two figures answer different questions.",
  },
  "pc-multiplier": {
    key: { kind: "number", value: 1350 },
    explanation: "An 8% rise multiplies by 1 + 0.08 = 1.08. ₹1,250 × 1.08 = ₹1,350.",
  },
  "pc-reverse": {
    key: { kind: "number", value: 70000 },
    explanation:
      "A 20% discount multiplies the original price by 0.8, so the original times 0.8 is ₹56,000. Undo it by dividing: 56,000 ÷ 0.8 = ₹70,000. Adding 20% to ₹56,000 would give ₹67,200, which is wrong.",
  },
  "pc-up-down": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "The multipliers are 1.1 and 0.9, and 1.1 × 0.9 = 0.99. So it ends at 99% of where it started: 1 per cent lower. The fall is 10% of a larger amount than the rise was.",
  },
  "pc-compound": {
    key: { kind: "number", value: 12597, tolerance: 0.5 },
    explanation:
      "Each year multiplies the balance by 1.08, so after 3 years it is 10,000 × 1.08³ = 10,000 × 1.259712 = ₹12,597.12, which is ₹12,597 to the nearest rupee. Simple interest would give only ₹12,400.",
  },
  "pc-times-four": {
    key: { kind: "number", value: 300 },
    explanation:
      "Multiplying by 4 is multiplying by 1 + 3, so the increase is 3 times the old amount: a 300% increase each year. A 100% increase would only double it.",
  },
  "pc-python": {
    key: { kind: "output", expected: "12597.12\n37.5%" },
    explanation:
      "1.08 ** 3 is the multiplier for three years, so balance is the compound total, rounded to 2 places. The format .1% multiplies by 100, adds a per cent sign and keeps 1 decimal place.",
  },
});
