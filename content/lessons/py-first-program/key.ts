import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "fp-quotes": {
    key: { kind: "output", expected: "7 * 6\n42" },
    explanation:
      "Inside quotes, `7 * 6` is text, and print shows text exactly as written. Without quotes it is a calculation, which Python works out before printing, so the second line is 42.",
  },
  "fp-two-values": {
    key: { kind: "output", expected: "Total: 100\n\ndone" },
    explanation:
      "print puts one space between the values it is given, so the first line is `Total: 100`. An empty `print()` prints an empty line. Then `done`.",
  },
  "fp-order": {
    key: { kind: "output", expected: "one\nthree" },
    explanation:
      "Everything from `#` to the end of its line is a comment, and Python skips it. The second line is all comment, and the third line's comment starts after its print, so only one and three appear.",
  },
  "fp-sep-end": {
    key: { kind: "output", expected: "2026-12-02\nLoading...done" },
    explanation:
      "`sep` replaces the space between values, giving `2026-12-02`. `end` replaces the new line print adds at the end, so the next print carries on along the same line: `Loading...done`.",
  },
  "fp-name-error": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation:
      "Without quotes, Python reads Hello as a name for something defined earlier. Nothing called Hello exists, so it stops with NameError: name 'Hello' is not defined.",
  },
  "fp-syntax-error": {
    key: { kind: "choice", correct: 3, options: 4 },
    run: "error",
    explanation:
      "The text opens with a quote that never closes, so Python cannot even read the line as a program. Errors in how a program is written are SyntaxErrors, found before anything runs.",
  },
  "fp-write-lines": {
    solution: 'print("Bedrock")\nprint("Lesson 1")\nprint("Ready")\n',
  },
  "fp-write-seconds": {
    solution: "print(60 * 60 * 24)\n",
  },
  "fp-fix": {
    solution: 'print("Shopping list")\nprint("eggs")\nprint("Items:", 3)\n',
  },
});
