import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "ra-recall": {
    key: { kind: "expression", expected: "\\frac{5}{11}", form: "fraction" },
    explanation:
      "Let x = 0.4545... The block has 2 digits, so 100x = 45.4545... Subtracting, 99x = 45, so x = 45/99, which simplifies to 5/11.",
  },
  "ra-simplify": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "gcd(18, 24) = 6, and dividing both parts by 6 gives 3 : 4. 9 : 12 and 6 : 8 are equal ratios but not the simplest, and 4 : 3 has the parts the wrong way round.",
  },
  "ra-part-whole": {
    key: { kind: "expression", expected: "\\frac{3}{8}", form: "fraction" },
    explanation:
      "A ratio of 3 : 5 means 3 cats for every 5 dogs, so 3 of every 3 + 5 = 8 animals are cats. The fraction that are cats is 3/8, not 3/5.",
  },
  "ra-share": {
    key: { kind: "number", value: 600 },
    explanation: "2 + 3 + 5 = 10 parts, so one part is ₹1,200 ÷ 10 = ₹120. The largest share is 5 parts: 5 × 120 = ₹600.",
  },
  "ra-reverse": {
    key: { kind: "number", value: 50000 },
    explanation:
      "The ratio has 8 + 1 + 1 = 10 parts, and the test set is 1 part. If 1 part is 5,000 examples, the whole is 10 × 5,000 = 50,000.",
  },
  "ra-unit-ratio": {
    key: { kind: "number", value: 2.5 },
    explanation: "Divide both parts by 4: 4 : 10 = 1 : 2.5.",
  },
  "ra-rate": {
    key: { kind: "number", value: 6750 },
    explanation:
      "The unit rate is 1,800 ÷ 4 = 450 images a minute. In 15 minutes that is 450 × 15 = 6,750. Or scale directly: 15/4 of 1,800.",
  },
  "ra-best-buy": {
    key: { kind: "choice", correct: 1, options: 3 },
    explanation:
      "Compare the price of one kilogram. 750 g for ₹180 is ₹180 ÷ 0.75 = ₹240 a kilogram. 1.2 kg for ₹276 is ₹276 ÷ 1.2 = ₹230 a kilogram, so the bigger pack is cheaper per gram.",
  },
  "ra-proportional": {
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "In direct proportion, y ÷ x is the same every time. 7/2, 17.5/5 and 28/8 are all 3.5. In the second, y goes up by 2 each time but y ÷ x changes (3, 2.5, 2.33...). In the third, y is x squared. In the fourth, y falls as x rises.",
  },
  "ra-inverse": {
    key: { kind: "number", value: 4 },
    explanation:
      "The job is 6 × 10 = 60 machine-hours of work, whatever the number of machines. Shared among 15 machines, it takes 60 ÷ 15 = 4 hours. More machines, less time: this is inverse proportion.",
  },
  "ra-scale": {
    key: { kind: "number", value: 1.6 },
    explanation:
      "Each centimetre on the map is 50,000 cm on the ground, so 3.2 cm is 3.2 × 50,000 = 160,000 cm. That is 1,600 m, or 1.6 km.",
  },
});
