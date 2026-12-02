import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "pp-recall": {
    key: { kind: "number", value: 4 },
    run: "line",
    explanation:
      "Lines 1 to 3 run: hours is 1 and minutes is 2. Line 4 uses the name secs, which was never given a value, so Python stops there with NameError.",
  },
  "pp-builtins": {
    key: { kind: "output", expected: "7 7\n9 3\n3.14" },
    explanation:
      "abs gives the distance from 0, so abs(−7) and abs(3 − 10) are both 7. max and min pick the largest and smallest of their values. round(x, 2) keeps 2 digits after the point.",
  },
  "pp-round": {
    key: { kind: "choice", correct: 1, options: 4 },
    run: "stdout",
    explanation:
      "When a number is exactly halfway, Python's round goes to the even neighbour: 2.5 becomes 2 and 3.5 becomes 4. Always rounding halves up would push totals slightly upwards over many roundings.",
  },
  "pp-import-error": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation: "Nothing has made the name math refer to anything yet: that is what import math does. Without it, Python stops with NameError on the first use.",
  },
  "pp-gcd": {
    key: { kind: "output", expected: "360\n12" },
    explanation:
      "2³ × 3² × 5 = 8 × 9 × 5 = 360. And 84 = 2² × 3 × 7, so the primes shared with 360 are 2² and 3, and the gcd is 4 × 3 = 12.",
  },
  "pp-ceil": {
    key: { kind: "number", value: 16 },
    run: { value: "batches" },
    explanation:
      "1000 / 64 = 15.625. Fifteen batches would leave 40 examples out, so a sixteenth, smaller batch is needed: math.ceil rounds up to 16.",
  },
  "pp-bases": {
    key: { kind: "output", expected: "0xff\n0b1010\n255\n00000101" },
    explanation:
      "hex and bin write a number in base 16 and base 2, with 0x and 0b in front. int(\"ff\", 16) reads text as base 16: 15 × 16 + 15 = 255. The format 08b shows 5 in binary, padded with zeros to 8 digits.",
  },
  "pp-wrap": {
    key: { kind: "number", value: 5 },
    run: { value: "finish" },
    explanation: "22 + 7 = 29 hours on a 24-hour clock. 29 = 1 × 24 + 5, so the run finishes at 5 o'clock the next morning.",
  },
  "pp-fix-import": {
    solution: '# Should print: 1.4142\nimport math\n\nprint(f"{math.sqrt(2):.4f}")\n',
  },
  "pp-write-ratio": {
    solution:
      '# A 4K screen. Print its shape in simplest form, like 16:9.\nimport math\n\nwidth = 3840\nheight = 2160\ng = math.gcd(width, height)\na = width // g\nb = height // g\nprint(f"{a}:{b}")\n',
  },
  "pp-write-circle": {
    solution: '# A circle of radius 3. Work out its area, then print it to 2 places.\nimport math\n\nradius = 3\narea = math.pi * radius ** 2\nprint(f"Area: {area:.2f}")\n',
  },
  "pp-write-finish": {
    solution:
      '# A training run starts at 22:45 and takes 400 minutes.\nstart_hour = 22\nstart_minute = 45\nrun_minutes = 400\n\nfinish = (start_hour * 60 + start_minute + run_minutes) % (24 * 60)\nfinish_hour = finish // 60\nfinish_minute = finish % 60\nprint(f"Finishes at {finish_hour:02d}:{finish_minute:02d}")\n',
  },
});
