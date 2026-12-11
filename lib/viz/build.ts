/**
 * Small C projects of a few files, built a step at a time as gcc builds
 * them, for the visual of the lesson on compiling and linking: the
 * preprocessed text of main.c, each object file's symbols as nm lists
 * them, and what the linker makes of them, a program and its output or
 * the error it stops with. Every step is held against real gcc and nm in
 * tests/unit/viz-build.test.ts.
 */

export type SourceFile = { name: string; lines: string[] };

/** A symbol as nm lists it: its type letter and its name. */
export type NmSymbol = { type: "T" | "U" | "D" | "B" | "b" | "d" | "t"; name: string };

export type BuildProject = {
  title: string;
  files: SourceFile[];
  /** The .c files compiled, each to a .o of the same name. */
  build: string[];
  /** The end of `gcc -E -P main.c`: the text after stdio.h's own declarations. */
  preprocessed: string[];
  /** Each object file's symbols, in the order nm lists them. */
  symbols: Record<string, NmSymbol[]>;
  link: { ok: true; output: string } | { ok: false; error: string };
};

export const SYMBOL_WORDS: Record<NmSymbol["type"], string> = {
  T: "a function defined here",
  t: "a static function, defined here and seen only here",
  D: "a global variable defined here with a value",
  d: "a static variable defined here with a value, seen only here",
  B: "a global variable defined here, starting at zero",
  b: "a static variable starting at zero, seen only here",
  U: "used here, defined in another file",
};

export const PROJECTS: BuildProject[] = [
  {
    title: "Two files",
    files: [
      { name: "util.h", lines: ["int square(int x);"] },
      { name: "util.c", lines: ['#include "util.h"', "", "int square(int x) {", "    return x * x;", "}"] },
      {
        name: "main.c",
        lines: [
          "#include <stdio.h>",
          '#include "util.h"',
          "",
          "#define N 4",
          "",
          "int main(void) {",
          '    printf("%d\\n", square(N));',
          "    return 0;",
          "}",
        ],
      },
    ],
    build: ["main.c", "util.c"],
    preprocessed: ["int square(int x);", "int main(void) {", '    printf("%d\\n", square(4));', "    return 0;", "}"],
    symbols: {
      "main.o": [
        { type: "T", name: "main" },
        { type: "U", name: "printf" },
        { type: "U", name: "square" },
      ],
      "util.o": [{ type: "T", name: "square" }],
    },
    link: { ok: true, output: "16" },
  },
  {
    title: "A missing definition",
    files: [
      { name: "geo.h", lines: ["int square(int x);", "int cube(int x);"] },
      { name: "geo.c", lines: ['#include "geo.h"', "", "int square(int x) {", "    return x * x;", "}"] },
      {
        name: "main.c",
        lines: [
          "#include <stdio.h>",
          '#include "geo.h"',
          "",
          "int main(void) {",
          '    printf("%d %d\\n", square(3), cube(3));',
          "    return 0;",
          "}",
        ],
      },
    ],
    build: ["main.c", "geo.c"],
    preprocessed: [
      "int square(int x);",
      "int cube(int x);",
      "int main(void) {",
      '    printf("%d %d\\n", square(3), cube(3));',
      "    return 0;",
      "}",
    ],
    symbols: {
      "main.o": [
        { type: "U", name: "cube" },
        { type: "T", name: "main" },
        { type: "U", name: "printf" },
        { type: "U", name: "square" },
      ],
      "geo.o": [{ type: "T", name: "square" }],
    },
    link: { ok: false, error: "undefined reference to `cube'" },
  },
  {
    title: "Defined twice",
    files: [
      { name: "a.c", lines: ["int helper(void) {", "    return 1;", "}"] },
      { name: "b.c", lines: ["int helper(void) {", "    return 2;", "}"] },
      {
        name: "main.c",
        lines: [
          "#include <stdio.h>",
          "",
          "int helper(void);",
          "",
          "int main(void) {",
          '    printf("%d\\n", helper());',
          "    return 0;",
          "}",
        ],
      },
    ],
    build: ["main.c", "a.c", "b.c"],
    preprocessed: ["int helper(void);", "int main(void) {", '    printf("%d\\n", helper());', "    return 0;", "}"],
    symbols: {
      "main.o": [
        { type: "U", name: "helper" },
        { type: "T", name: "main" },
        { type: "U", name: "printf" },
      ],
      "a.o": [{ type: "T", name: "helper" }],
      "b.o": [{ type: "T", name: "helper" }],
    },
    link: { ok: false, error: "multiple definition of `helper'" },
  },
  {
    title: "Globals and static",
    files: [
      {
        name: "counter.c",
        lines: [
          "int total = 5;",
          "int hits;",
          "static int calls;",
          "",
          "int bump(int by) {",
          "    calls++;",
          "    hits++;",
          "    total += by;",
          "    return total;",
          "}",
        ],
      },
      {
        name: "main.c",
        lines: [
          "#include <stdio.h>",
          "",
          "extern int total;",
          "int bump(int by);",
          "",
          "int main(void) {",
          "    int now = bump(3);",
          '    printf("%d %d\\n", now, total);',
          "    return 0;",
          "}",
        ],
      },
    ],
    build: ["main.c", "counter.c"],
    preprocessed: [
      "extern int total;",
      "int bump(int by);",
      "int main(void) {",
      "    int now = bump(3);",
      '    printf("%d %d\\n", now, total);',
      "    return 0;",
      "}",
    ],
    symbols: {
      "main.o": [
        { type: "U", name: "bump" },
        { type: "T", name: "main" },
        { type: "U", name: "printf" },
        { type: "U", name: "total" },
      ],
      "counter.o": [
        { type: "T", name: "bump" },
        { type: "b", name: "calls" },
        { type: "B", name: "hits" },
        { type: "D", name: "total" },
      ],
    },
    link: { ok: true, output: "8 8" },
  },
];

export const STAGES = ["Source", "Preprocess", "Compile and assemble", "Link"] as const;
export type Stage = (typeof STAGES)[number];

/** The commands that run each stage, as a learner would type them. */
export function commands(project: BuildProject, stage: Stage): string[] {
  const objects = project.build.map((f) => f.replace(/\.c$/, ".o"));
  if (stage === "Source") return [];
  if (stage === "Preprocess") return ["gcc -E -P main.c"];
  if (stage === "Compile and assemble")
    return [...project.build.map((f) => `gcc -c ${f}`), ...objects.map((o) => `nm ${o}`)];
  return [`gcc ${objects.join(" ")} -o prog`, ...(project.link.ok ? ["./prog"] : [])];
}
