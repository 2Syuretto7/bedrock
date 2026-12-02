import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "ix-recall": {
    key: { kind: "output", expected: "1\n1000.5" },
    explanation:
      "6/8 is 3/4, and 3/4 + 1/4 is exactly 1, which a Fraction prints as 1. 1e3 is the float 1000.0, and 1000.5 is a sum of halves, exact in binary, so it prints plainly.",
  },
  "ix-index": {
    key: { kind: "output", expected: "p h n\n6 n" },
    explanation:
      "Positions count from 0: p is 0, y is 1, t is 2, h is 3. Index −1 is the last character, n. The string has 6 characters, so the last is at 6 − 1 = 5, which is n again.",
  },
  "ix-error": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation:
      "data has 4 characters, at positions 0 to 3. There is no position 4, so Python stops with IndexError: string index out of range. The last character is word[3], or word[-1].",
  },
  "ix-slice": {
    key: { kind: "output", expected: "bed\nrock\nbed\nbdok" },
    explanation:
      "s[0:3] runs from 0 up to but not including 3: bed. s[3:] runs from 3 to the end: rock. s[:-4] stops 4 from the end, at position 3: bed again. s[::2] takes every second character: b, d, o, k.",
  },
  "ix-reverse": {
    key: { kind: "choice", correct: 0, options: 4 },
    run: "stdout",
    explanation:
      "A step of −1 walks backwards from the end to the start, so [::-1] reverses a string. stressed backwards is desserts.",
  },
  "ix-binary": {
    key: { kind: "output", expected: "0b1101\n1101\n13" },
    explanation:
      "bin(13) is the text 0b1101, since 13 = 8 + 4 + 1. Slicing from position 2 drops the 0b. int reads the digits that are left as base 2, giving 13 back.",
  },
  "ix-wrap": {
    key: { kind: "choice", correct: 0, options: 4 },
    run: "stdout",
    explanation:
      "Position 5 is Saturday. Ten days later is position 15, past the end, and 15 % 7 = 1 wraps it round to position 1, which is T for Tuesday.",
  },
  "ix-check": {
    key: { kind: "output", expected: "True\nTrue" },
    explanation:
      "The last 3 characters are .pt, so the first line is True. The first 5 are model, and position 6, after the underscore at 5, is v, so both parts of the and hold.",
  },
  "ix-immutable": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation:
      "Strings are immutable: no character of a string can be changed. Assigning to name[0] stops with TypeError: 'str' object does not support item assignment. Build a new string instead: name = \"B\" + name[1:].",
  },
  "ix-write-initials": {
    solution: '# Print the initials, like A.L.\nfirst = "Ada"\nlast = "Lovelace"\ninitials = first[0] + "." + last[0] + "."\nprint(initials)\n',
  },
  "ix-write-date": {
    solution:
      '# A date written year-month-day.\ndate = "2026-12-02"\nyear = int(date[0:4])\nmonth = int(date[5:7])\nday = int(date[8:10])\nprint(f"Day {day} of month {month}, {year}")\n',
  },
  "ix-write-mask": {
    solution:
      '# Show only the last four digits of a card number.\ncard = "4111222233334444"\nmasked = "*" * (len(card) - 4) + card[-4:]\nprint(masked)\n',
  },
});
