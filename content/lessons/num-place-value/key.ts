import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "pv-digit": {
    key: { kind: "number", value: 7000 },
    explanation: "In 47,302 the 7 sits in the thousands place, four places from the right, so it stands for 7 × 1000 = 7000.",
  },
  "pv-expanded": {
    key: { kind: "number", value: 30509 },
    explanation:
      "3 ten-thousands, no thousands, 5 hundreds, no tens and 9 ones. The empty places still need a digit, 0, which gives 30509.",
  },
  "pv-binary-read": {
    key: { kind: "number", value: 45 },
    explanation: "Reading from the right, the places are 1, 2, 4, 8, 16 and 32. The 1s sit on 32, 8, 4 and 1, and 32 + 8 + 4 + 1 = 45.",
  },
  "pv-binary-write": {
    key: { kind: "number", value: 1101 },
    explanation: "13 = 8 + 4 + 1. That uses the 8, the 4 and the 1 but not the 2, so the bits from the 8 down are 1, 1, 0, 1: 1101.",
  },
  "pv-byte-max": {
    key: { kind: "number", value: 255 },
    explanation: "With every bit on, 8 bits make 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255, one less than 2⁸ = 256.",
  },
  "pv-sixteen-bits": {
    key: { kind: "number", value: 65536 },
    explanation: "Each bit doubles the number of patterns, so 16 bits make 2¹⁶ = 65,536 different values, from 0 up to 65,535.",
  },
  "pv-hex": {
    key: { kind: "number", value: 42 },
    explanation: "In base sixteen the places are 16 and 1. 2A means 2 sixteens and A, which is ten, ones: 32 + 10 = 42.",
  },
  "pv-literals": {
    key: { kind: "output", expected: "11\n31\n1000000" },
    explanation:
      "Python reads `0b1011` as binary, 8 + 2 + 1 = 11, and `0x1f` as hexadecimal, 16 + 15 = 31. Underscores are only for reading, like the commas in 1,000,000. print always shows numbers in decimal.",
  },
  "pv-binary-sum": {
    key: { kind: "choice", correct: 0, options: 4 },
    run: "stdout",
    explanation:
      "`0b100` is just another way of writing 4. Python adds the numbers, 4 + 4 = 8, and prints the result in decimal. How a number was written does not change what it is.",
  },
  "pv-leading-zero": {
    key: { kind: "choice", correct: 3, options: 4 },
    run: "error",
    explanation:
      "A decimal number with a leading zero is not valid Python 3. Older languages read 012 as base eight, and Python refuses rather than guess which you meant; write `0o12` for base eight.",
  },
});
