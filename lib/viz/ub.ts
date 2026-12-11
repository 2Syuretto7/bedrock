/**
 * Programs with undefined behaviour, and what each does when g++ builds it
 * three ways: unoptimised, optimised, and with UndefinedBehaviorSanitizer,
 * for the visual of the lesson on undefined behaviour. Every output is
 * g++ 13's on x86-64, as a terminal shows it, and
 * tests/unit/viz-cpp.test.ts builds and runs each again to check.
 */

export const BUILDS = ["-O0", "-O2", "-O1 -fsanitize=undefined"] as const;
export type Build = (typeof BUILDS)[number];

/** The flags every build adds: warnings on, and the sanitiser stopping at its first report. */
export const UB_FLAGS = "-std=c++20 -Wall -Wextra";
export const SANITISE_FLAGS = "-fno-sanitize-recover=all";

export type Run = {
  /** What the program prints, standard output and error together, line by line. */
  printed: string[];
  /** False when it never stops, and is stopped after two seconds. */
  stops: boolean;
};

export type UbProgram = {
  name: string;
  lines: string[];
  runs: Record<Build, Run>;
  notes: Record<Build, string>;
};

export const UB_PROGRAMS: UbProgram[] = [
  {
    name: "Reading past the end",
    lines: [
      "#include <cstdio>",
      "",
      "int table[4] = {10, 20, 30, 40};",
      "",
      "bool contains(int v) {",
      "    for (int i = 0; i <= 4; ++i)",
      "        if (table[i] == v) return true;",
      "    return false;",
      "}",
      "",
      "int main() {",
      '    std::printf("%d\\n", contains(30));',
      '    std::printf("%d\\n", contains(99));',
      "}",
    ],
    runs: {
      "-O0": { printed: ["1", "0"], stops: true },
      "-O2": { printed: ["1", "1"], stops: true },
      "-O1 -fsanitize=undefined": {
        printed: ["1", "prog.cpp:7:20: runtime error: index 4 out of bounds for type 'int [4]'"],
        stops: true,
      },
    },
    notes: {
      "-O0":
        "Unoptimised, the loop reads table[4], past the end, finds whatever happens to lie there, not 99, and returns false. It looks right by luck.",
      "-O2":
        "Reading table[4] is undefined, so the optimiser may assume the loop returns before i reaches 4. Then the only way out is return true, and contains(99) says 99 is there.",
      "-O1 -fsanitize=undefined":
        "UBSan checks every index into an array whose size it knows, and stops the program at the first one out of bounds, naming the line and the index.",
    },
  },
  {
    name: "Shifting too far",
    lines: [
      "#include <cstdio>",
      "",
      "int shift(int x, int n) {",
      "    return x << n;",
      "}",
      "",
      "int main() {",
      '    std::printf("%d\\n", shift(1, 4));',
      '    std::printf("%d\\n", shift(1, 32));',
      "}",
    ],
    runs: {
      "-O0": { printed: ["16", "1"], stops: true },
      "-O2": { printed: ["16", "0"], stops: true },
      "-O1 -fsanitize=undefined": {
        printed: ["16", "prog.cpp:4:14: runtime error: shift exponent 32 is too large for 32-bit type 'int'"],
        stops: true,
      },
    },
    notes: {
      "-O0":
        "Shifting a 32-bit int by 32 is undefined. Unoptimised, the shl instruction runs, and x86 uses only the low five bits of the count, so it shifts by 0: 1.",
      "-O2":
        "Optimised, g++ works shift(1, 32) out at compile time and gets 0. Two builds of one program, two answers, and neither is wrong, since the language promised nothing.",
      "-O1 -fsanitize=undefined":
        "UBSan checks every shift's count against the width of the type, and reports the first one that is too large.",
    },
  },
  {
    name: "A loop that overflows",
    lines: [
      "#include <cstdio>",
      "",
      "int main() {",
      "    int count = 0;",
      "    for (int i = 1; i > 0; i *= 2) ++count;",
      '    std::printf("%d\\n", count);',
      "}",
    ],
    runs: {
      "-O0": { printed: ["31"], stops: true },
      "-O2": { printed: [], stops: false },
      "-O1 -fsanitize=undefined": {
        printed: [
          "prog.cpp:5:30: runtime error: signed integer overflow: 1073741824 * 2 cannot be represented in type 'int'",
        ],
        stops: true,
      },
    },
    notes: {
      "-O0":
        "Unoptimised, i doubles until it wraps round to a negative number on the 31st doubling, the loop ends and 31 is printed.",
      "-O2":
        "Signed overflow cannot happen in a correct program, so the optimiser reasons that a positive i doubled stays positive, i > 0 is always true, and the loop never ends.",
      "-O1 -fsanitize=undefined":
        "UBSan checks every signed multiplication and stops at the one that overflows, before the loop can go wrong.",
    },
  },
  {
    name: "Overflow that looks fine",
    lines: [
      "#include <cstdio>",
      "",
      "int main() {",
      "    int big = 2000000000;",
      "    int doubled = big * 2;",
      '    std::printf("%d\\n", doubled);',
      "}",
    ],
    runs: {
      "-O0": { printed: ["-294967296"], stops: true },
      "-O2": { printed: ["-294967296"], stops: true },
      "-O1 -fsanitize=undefined": {
        printed: [
          "prog.cpp:5:9: runtime error: signed integer overflow: 2000000000 * 2 cannot be represented in type 'int'",
        ],
        stops: true,
      },
    },
    notes: {
      "-O0": "Both builds wrap round to the same negative number, so tests that compare the two builds would pass.",
      "-O2":
        "The same answer as -O0 today. Undefined behaviour need not misbehave: it is a bug that may stay quiet until a new compiler, new flags or a change elsewhere wakes it.",
      "-O1 -fsanitize=undefined":
        "Only the sanitiser shows the bug, which neither warnings nor comparing builds found.",
    },
  },
];
