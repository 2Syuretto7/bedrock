import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "int-recall": {
    key: { kind: "number", value: 11 },
    explanation: "The places from the right are 1, 2, 4 and 8. The 1s sit on 8, 2 and 1, so 1011 in binary is 8 + 2 + 1 = 11.",
  },
  "int-add": {
    key: { kind: "number", value: 5 },
    explanation: "Start at −7 and move 12 to the right. Seven steps bring you to 0, and the other five to 5.",
  },
  "int-subtract": {
    key: { kind: "number", value: -5 },
    explanation: "3 − 8 = 3 + (−8): start at 3 and move 8 to the left. Three steps reach 0, five more reach −5.",
  },
  "int-subtract-negative": {
    key: { kind: "number", value: 5 },
    explanation: "Subtracting −9 is adding its opposite, +9. So −4 − (−9) = −4 + 9 = 5.",
  },
  "int-distance": {
    key: { kind: "number", value: 15 },
    explanation: "The distance is |9 − (−6)| = |15| = 15: six steps from −6 to 0, then nine more to 9.",
  },
  "int-times": {
    key: { kind: "number", value: 12 },
    explanation:
      "Two negatives make a positive: (−3) × (−4) = 12. The pattern forces it, since each step down in the second number adds 3, and the next lesson proves it from the distributive law.",
  },
  "int-cube": {
    key: { kind: "number", value: -8 },
    explanation: "(−2)³ = (−2) × (−2) × (−2). The first two make 4, and 4 × (−2) = −8. An odd number of negative factors leaves a negative.",
  },
  "int-always": {
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "a − b and b − a are the same distance apart in opposite directions, so a − b = −(b − a) always. The others fail for a = 1, b = 2: 1 − 2 ≠ 2 − 1, |1 − 2| = 1 but |1| − |2| = −1, and −(−1) = 1, not −1.",
  },
  "int-python": {
    key: { kind: "output", expected: "7\n7\n-4" },
    explanation:
      "`abs` gives the distance from zero, so 3 + 4 = 7. `5 - -2` subtracts −2, which adds 2, giving 7. And `//` rounds down, towards the left of the number line, so −7 // 2 is −4, not −3.",
  },
});
