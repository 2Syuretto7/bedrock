/**
 * Small C programs with a memory bug each, stepped a line at a time, for
 * the visual of the lesson on memory bugs: the heap's blocks after each
 * step, and at the step where the bug happens, what AddressSanitizer
 * reports. Each report is held against gcc's own -fsanitize=address run of
 * the program in tests/unit/viz-sanitiser.test.ts, so the visual never
 * shows a report the sanitiser would not give.
 */

export type BlockState = { name: string; bytes: number; state: "in use" | "freed" };

export type SanitiserStep = {
  /** The line of the program, counted from 1, that this step runs. */
  line: number;
  note: string;
  heap: BlockState[];
};

/** What the sanitiser reports: the error's name, then the facts it gives, each with the line it points to. */
export type Report = {
  error: string;
  /** The access, such as "READ of size 4", and the line it is on; for a leak, the leak and the line that allocated it. */
  access: string;
  line: number;
  /** Where the address is, such as "0 bytes after 16-byte region", if the report says. */
  region?: string;
  freedAt?: number;
  allocatedAt?: number;
};

export type BuggyProgram = {
  title: string;
  /** The bug, in the lesson's words. */
  bug: string;
  lines: string[];
  steps: SanitiserStep[];
  report: Report;
};

const head = ["#include <stdio.h>", "#include <stdlib.h>", "", "int main(void) {"];
const tail = ["    return 0;", "}"];

const block = (name: string, bytes: number, state: BlockState["state"] = "in use"): BlockState => ({
  name,
  bytes,
  state,
});

export const PROGRAMS: BuggyProgram[] = [
  {
    title: "Use after free",
    bug: "use after free",
    lines: [
      ...head,
      "    int *xs = malloc(4 * sizeof(int));",
      "    xs[0] = 7;",
      "    free(xs);",
      '    printf("%d\\n", xs[0]);',
      ...tail,
    ],
    steps: [
      { line: 5, note: "malloc gives xs a block of 16 bytes on the heap.", heap: [block("xs", 16)] },
      { line: 6, note: "xs[0] is the block's first int, now 7.", heap: [block("xs", 16)] },
      {
        line: 7,
        note: "free gives the block back. xs still holds its address, but the block is no longer the program's.",
        heap: [block("xs", 16, "freed")],
      },
      {
        line: 8,
        note: "Reading xs[0] reads freed memory. Without the sanitiser this may print 7, or anything; with it, the program stops here.",
        heap: [block("xs", 16, "freed")],
      },
    ],
    report: {
      error: "heap-use-after-free",
      access: "READ of size 4",
      line: 8,
      region: "0 bytes inside of 16-byte region",
      freedAt: 7,
      allocatedAt: 5,
    },
  },
  {
    title: "Double free",
    bug: "double free",
    lines: [
      ...head,
      "    char *name = malloc(8);",
      "    char *copy = name;",
      "    free(name);",
      "    free(copy);",
      ...tail,
    ],
    steps: [
      { line: 5, note: "malloc gives name a block of 8 bytes.", heap: [block("name", 8)] },
      { line: 6, note: "copy holds the same address: one block, two pointers.", heap: [block("name", 8)] },
      { line: 7, note: "free gives the block back through name.", heap: [block("name", 8, "freed")] },
      {
        line: 8,
        note: "free(copy) gives back the same block a second time. The allocator's own records may now be corrupt; the sanitiser stops the program.",
        heap: [block("name", 8, "freed")],
      },
    ],
    report: { error: "attempting double-free", access: "free", line: 8, freedAt: 7, allocatedAt: 5 },
  },
  {
    title: "One past the end",
    bug: "heap buffer overflow",
    lines: [
      ...head,
      "    int *xs = malloc(4 * sizeof(int));",
      "    for (int i = 0; i <= 4; i++) {",
      "        xs[i] = i;",
      "    }",
      "    free(xs);",
      ...tail,
    ],
    steps: [
      { line: 5, note: "malloc gives xs room for four ints, 16 bytes.", heap: [block("xs", 16)] },
      { line: 7, note: "i is 0: xs[0] = 0.", heap: [block("xs", 16)] },
      { line: 7, note: "i is 1: xs[1] = 1.", heap: [block("xs", 16)] },
      { line: 7, note: "i is 2: xs[2] = 2.", heap: [block("xs", 16)] },
      { line: 7, note: "i is 3: xs[3] = 3, the last int of the block.", heap: [block("xs", 16)] },
      {
        line: 7,
        note: "i is 4, since the loop tests i <= 4: xs[4] is the 4 bytes just after the block, and writing there is an overflow.",
        heap: [block("xs", 16)],
      },
    ],
    report: {
      error: "heap-buffer-overflow",
      access: "WRITE of size 4",
      line: 7,
      region: "0 bytes after 16-byte region",
      allocatedAt: 5,
    },
  },
  {
    title: "Past a local array",
    bug: "stack buffer overflow",
    lines: [
      ...head,
      "    int counts[3] = {0};",
      "    for (int i = 0; i <= 3; i++) {",
      "        counts[i] = i * 10;",
      "    }",
      '    printf("%d\\n", counts[2]);',
      ...tail,
    ],
    steps: [
      { line: 5, note: "counts is three ints in main's frame on the stack, not on the heap.", heap: [] },
      { line: 7, note: "i is 0: counts[0] = 0.", heap: [] },
      { line: 7, note: "i is 1: counts[1] = 10.", heap: [] },
      { line: 7, note: "i is 2: counts[2] = 20.", heap: [] },
      {
        line: 7,
        note: "i is 3: counts[3] is just past the array, in whatever the frame holds next. The sanitiser stops the write.",
        heap: [],
      },
    ],
    report: { error: "stack-buffer-overflow", access: "WRITE of size 4", line: 7 },
  },
  {
    title: "A leak",
    bug: "memory leak",
    lines: [
      ...head,
      "    for (int i = 0; i < 3; i++) {",
      "        char *line = malloc(100);",
      "        line[0] = 'x';",
      "    }",
      ...tail,
    ],
    steps: [
      { line: 6, note: "The first pass asks for 100 bytes.", heap: [block("line", 100)] },
      {
        line: 6,
        note: "The second pass asks for 100 more. line now holds the new address, and nothing holds the first block's.",
        heap: [block("line", 100), block("line", 100)],
      },
      {
        line: 6,
        note: "The third pass leaves two blocks that nothing points to.",
        heap: [block("line", 100), block("line", 100), block("line", 100)],
      },
      {
        line: 10,
        note: "main returns with three blocks never freed. The leak checker finds them when the program ends.",
        heap: [block("line", 100), block("line", 100), block("line", 100)],
      },
    ],
    report: { error: "detected memory leaks", access: "Direct leak of 300 byte(s) in 3 object(s)", line: 6 },
  },
];

/** The report as the visual prints it, a line for each fact, as AddressSanitizer words them. */
export function reportLines(program: BuggyProgram): string[] {
  const r = program.report;
  const sanitiser = r.error === "detected memory leaks" ? "LeakSanitizer" : "AddressSanitizer";
  const lines = [`ERROR: ${sanitiser}: ${r.error}`];
  if (r.error === "detected memory leaks") lines.push(`${r.access} allocated from:`, `    in main prog.c:${r.line}`);
  else if (r.access === "free") lines.push(`    in main prog.c:${r.line}`);
  else lines.push(`${r.access} at`, `    in main prog.c:${r.line}`);
  if (r.region) lines.push(`located ${r.region}`);
  if (r.freedAt) lines.push("freed by thread T0 here:", `    in main prog.c:${r.freedAt}`);
  if (r.allocatedAt && r.error !== "detected memory leaks")
    lines.push(
      `${r.freedAt ? "previously allocated" : "allocated"} by thread T0 here:`,
      `    in main prog.c:${r.allocatedAt}`,
    );
  return lines;
}
