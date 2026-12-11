/**
 * The stack and the heap of a running C program, a step at a time, for the
 * visual of the lesson on them: the frames on the stack with their
 * variables, the blocks on the heap with what they hold, and what has been
 * printed. Every step is held against gcc's own run of an instrumented copy
 * of the program in tests/unit/viz-memory.test.ts.
 */

/** A variable's value: a number, "?" before it is given one, or a pointer to a heap block by its name. */
export type Value = number | "?" | { block: string };

export type Frame = { fn: string; vars: [string, Value][]; returns?: number };

export type Block = { name: string; values: (number | "?")[]; freed: boolean };

export type MemoryStep = {
  /** The line just run, counted from 0. */
  line: number;
  /** The frames, main's at the bottom. */
  stack: Frame[];
  heap: Block[];
  printed: string;
  note: string;
};

export type MemoryProgram = { title: string; lines: string[]; steps: MemoryStep[] };

/** How many bytes each element of a heap block takes: they are all ints here. */
export const ELEMENT = 4;

/** Where each heap block starts, for showing a pointer as an address. */
export const HEAP_BASE = 0x5000;
/** Where the stack starts: it grows down, towards lower addresses, as on Linux. */
export const STACK_TOP = 0x7ff0;

const block = (name: string, values: (number | "?")[], freed = false): Block => ({ name, values, freed });

const fact = (n: number, returns?: number): Frame => ({
  fn: "fact",
  vars: [["n", n]],
  ...(returns ? { returns } : {}),
});

export const MEMORY_PROGRAMS: MemoryProgram[] = [
  {
    title: "A block that outlives its function",
    lines: [
      "int *make(int n) {",
      "    int *xs = malloc(n * sizeof(int));",
      "    for (int i = 0; i < n; i++) {",
      "        xs[i] = i * i;",
      "    }",
      "    return xs;",
      "}",
      "",
      "int main(void) {",
      "    int n = 4;",
      "    int *squares = make(n);",
      "    int total = squares[1] + squares[3];",
      "    free(squares);",
      '    printf("%d\\n", total);',
      "    return 0;",
      "}",
    ],
    steps: [
      {
        line: 9,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", "?"],
              ["total", "?"],
            ],
          },
        ],
        heap: [],
        printed: "",
        note: "main's frame holds its three local variables. Only n has a value yet; the others hold whatever bytes were there before.",
      },
      {
        line: 0,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", "?"],
              ["total", "?"],
            ],
          },
          {
            fn: "make",
            vars: [
              ["n", 4],
              ["xs", "?"],
            ],
          },
        ],
        heap: [],
        printed: "",
        note: "Calling make pushes a new frame on top of main's, with its own n, a copy of main's 4.",
      },
      {
        line: 1,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", "?"],
              ["total", "?"],
            ],
          },
          {
            fn: "make",
            vars: [
              ["n", 4],
              ["xs", { block: "A" }],
            ],
          },
        ],
        heap: [block("A", ["?", "?", "?", "?"])],
        printed: "",
        note: "malloc finds 16 bytes on the heap, room for four ints, and returns their address. It does not clear them.",
      },
      {
        line: 3,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", "?"],
              ["total", "?"],
            ],
          },
          {
            fn: "make",
            vars: [
              ["n", 4],
              ["xs", { block: "A" }],
            ],
          },
        ],
        heap: [block("A", [0, 1, 4, 9])],
        printed: "",
        note: "The loop fills the block through xs: 0, 1, 4 and 9.",
      },
      {
        line: 10,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", { block: "A" }],
              ["total", "?"],
            ],
          },
        ],
        heap: [block("A", [0, 1, 4, 9])],
        printed: "",
        note: "make returns and its frame is popped: its n and xs are gone. The block on the heap stays, and squares now holds its address.",
      },
      {
        line: 11,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", { block: "A" }],
              ["total", 10],
            ],
          },
        ],
        heap: [block("A", [0, 1, 4, 9])],
        printed: "",
        note: "squares[1] + squares[3] is 1 + 9.",
      },
      {
        line: 12,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", { block: "A" }],
              ["total", 10],
            ],
          },
        ],
        heap: [block("A", [0, 1, 4, 9], true)],
        printed: "",
        note: "free gives the block back. squares still holds its address, but it now dangles: reading through it would be a use after free.",
      },
      {
        line: 13,
        stack: [
          {
            fn: "main",
            vars: [
              ["n", 4],
              ["squares", { block: "A" }],
              ["total", 10],
            ],
          },
        ],
        heap: [block("A", [0, 1, 4, 9], true)],
        printed: "10\n",
        note: "total is main's own variable, on the stack, so printing it is safe.",
      },
    ],
  },
  {
    title: "Recursion",
    lines: [
      "int fact(int n) {",
      "    if (n <= 1) {",
      "        return 1;",
      "    }",
      "    return n * fact(n - 1);",
      "}",
      "",
      "int main(void) {",
      "    int r = fact(4);",
      '    printf("%d\\n", r);',
      "    return 0;",
      "}",
    ],
    steps: [
      { line: 8, stack: [{ fn: "main", vars: [["r", "?"]] }], heap: [], printed: "", note: "main calls fact(4)." },
      {
        line: 4,
        stack: [{ fn: "main", vars: [["r", "?"]] }, fact(4)],
        heap: [],
        printed: "",
        note: "fact(4) needs fact(3) before it can multiply, so it calls it and waits.",
      },
      {
        line: 4,
        stack: [{ fn: "main", vars: [["r", "?"]] }, fact(4), fact(3)],
        heap: [],
        printed: "",
        note: "Each call has a frame of its own, with its own n.",
      },
      {
        line: 4,
        stack: [{ fn: "main", vars: [["r", "?"]] }, fact(4), fact(3), fact(2)],
        heap: [],
        printed: "",
        note: "Four frames are waiting now, main's and three of fact's.",
      },
      {
        line: 2,
        stack: [{ fn: "main", vars: [["r", "?"]] }, fact(4), fact(3), fact(2), fact(1, 1)],
        heap: [],
        printed: "",
        note: "n is 1, the base case: fact(1) returns 1 without calling again. This is the deepest the stack goes.",
      },
      {
        line: 4,
        stack: [{ fn: "main", vars: [["r", "?"]] }, fact(4), fact(3), fact(2, 2)],
        heap: [],
        printed: "",
        note: "fact(1)'s frame is popped, and fact(2) carries on: 2 × 1 = 2.",
      },
      {
        line: 4,
        stack: [{ fn: "main", vars: [["r", "?"]] }, fact(4), fact(3, 6)],
        heap: [],
        printed: "",
        note: "fact(3) gets 2 back and returns 3 × 2 = 6.",
      },
      {
        line: 4,
        stack: [{ fn: "main", vars: [["r", "?"]] }, fact(4, 24)],
        heap: [],
        printed: "",
        note: "fact(4) returns 4 × 6 = 24.",
      },
      {
        line: 9,
        stack: [{ fn: "main", vars: [["r", 24]] }],
        heap: [],
        printed: "24\n",
        note: "Only main's frame is left, and r holds 24. The heap was never used.",
      },
    ],
  },
];

/** The address a heap block starts at: blocks are laid out in the order they are named, 16 bytes apart at least. */
export function blockAddress(program: MemoryProgram, name: string): number {
  const names = [...new Set(program.steps.flatMap((s) => s.heap.map((b) => b.name)))].sort();
  let at = HEAP_BASE;
  for (const n of names) {
    if (n === name) return at;
    const size = Math.max(
      ...program.steps.flatMap((s) => s.heap.filter((b) => b.name === n).map((b) => b.values.length)),
    );
    at += Math.max(16, Math.ceil((size * ELEMENT) / 16) * 16);
  }
  throw new Error(`${name} is not a block of ${program.title}`);
}

/** A step as one line of text, as the instrumented C program prints it: frames from main up, then blocks in use. */
export function snapshot(step: MemoryStep): string {
  const value = (v: Value) => (typeof v === "object" ? v.block : String(v));
  const frames = step.stack.map((f) =>
    [f.fn, ...f.vars.map(([name, v]) => `${name}=${value(v)}`), ...(f.returns ? [`returns=${f.returns}`] : [])].join(
      " ",
    ),
  );
  const blocks = step.heap.map((b) => `${b.name}${b.freed ? " freed" : `=${b.values.join(",")}`}`);
  return [...frames, ...blocks].join(" | ");
}
