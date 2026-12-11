import { describe, expect, it } from "vitest";
import { seeded } from "@/engine/review/random";
import { LIFETIME_PROGRAMS, printedAfter } from "@/lib/viz/lifetimes";
import { MOVE_CASES, moveProgram } from "@/lib/viz/moves";
import { build, TEMPLATE_CALLS, TEMPLATE_LINES } from "@/lib/viz/templates";
import { allowed, EMPTY, run, VECTOR_OPS, type VectorOp } from "@/lib/viz/vector";
import { GPP_TIMEOUT, hasGpp } from "./support/cpp";
import { runShell } from "./support/shell";

/**
 * The visuals of C and C++ for performance against g++: whatever a visual
 * says a C++ program does, a real program compiled by g++ does too.
 */

const FLAGS = "-std=c++20 -O1 -g -Wall -Wextra -Werror -fsanitize=address,undefined -fno-sanitize-recover=all";

/** Compiles a C++ program with g++ and runs it, as the bank's questions are run. */
function gpp(code: string, flags = FLAGS) {
  return runShell(
    [
      "cat > prog.cpp <<'BEDROCK_CPP_END'",
      code,
      "BEDROCK_CPP_END",
      `g++ ${flags} -o prog prog.cpp >&2 && ASAN_OPTIONS=detect_leaks=0 ./prog`,
    ].join("\n"),
  );
}

describe.runIf(hasGpp)("the vector visual", () => {
  const cpp: Record<VectorOp, string> = {
    push_back: "v.push_back(next++);",
    pop_back: "v.pop_back();",
    "reserve(8)": "v.reserve(8);",
    "clear()": "v.clear();",
    "shrink_to_fit()": "v.shrink_to_fit();",
  };

  /** A program that does the operations and prints, after each, the size, the capacity and whether the block moved. */
  const program = (ops: VectorOp[]) =>
    [
      "#include <cstdio>",
      "#include <vector>",
      "",
      "int main() {",
      "    std::vector<int> v;",
      "    int next = 1;",
      ...ops.flatMap((op) => [
        "    {",
        "        const int* before = v.data();",
        `        ${cpp[op]}`,
        '        std::printf("%zu %zu %d\\n", v.size(), v.capacity(), v.data() != before ? 1 : 0);',
        "    }",
      ]),
      "}",
    ].join("\n");

  const sequences: VectorOp[][] = [
    Array(9).fill("push_back"),
    ["push_back", "push_back", "push_back", "reserve(8)", "push_back", "push_back", "shrink_to_fit()", "push_back"],
    ["reserve(8)", ...Array(9).fill("push_back"), "clear()", "push_back", "shrink_to_fit()", "pop_back"],
    ["push_back", "push_back", "push_back", "push_back", "push_back", "clear()", "shrink_to_fit()", "push_back"],
  ];
  // And random walks, as a learner might press the buttons.
  for (let seed = 1; seed <= 4; seed++) {
    const rng = seeded(seed * 31);
    const ops: VectorOp[] = [];
    let steps = run([]);
    while (ops.length < 30) {
      const state = steps.at(-1)?.state ?? EMPTY;
      // Pushes come up most, as they do when a learner tries it.
      const op = rng.next() < 0.5 ? "push_back" : rng.pick(VECTOR_OPS);
      if (!allowed(state, op)) continue;
      ops.push(op);
      steps = run(ops);
    }
    sequences.push(ops);
  }

  for (const [i, ops] of sequences.entries()) {
    it(`grows as g++'s std::vector does, sequence ${i + 1}`, { timeout: GPP_TIMEOUT }, () => {
      const { stdout, stderr, status } = gpp(program(ops));
      expect(status, stderr).toBe(0);
      const want = run(ops).map((s) => `${s.state.values.length} ${s.state.capacity} ${s.reallocated ? 1 : 0}`);
      expect(stdout.trim().split("\n")).toEqual(want);
    });
  }
});

describe.runIf(hasGpp)("the lifetimes visual", () => {
  for (const program of LIFETIME_PROGRAMS) {
    it(`prints what g++'s build of "${program.title}" prints, step by step`, { timeout: GPP_TIMEOUT }, () => {
      const { stdout, stderr, status } = gpp(program.lines.join("\n"));
      expect(status, stderr).toBe(0);
      expect(stdout.trim().split("\n")).toEqual(printedAfter(program, program.steps.length - 1));
      for (const step of program.steps) expect(step.line).toBeLessThanOrEqual(program.lines.length);
      // The last step is main's closing brace.
      expect(program.steps.at(-1)!.line).toBe(program.lines.length);
    });
  }
});

describe.runIf(hasGpp)("the copy-or-move visual", () => {
  for (const c of MOVE_CASES) {
    it(`prints what g++'s build of "${c.label}" prints`, { timeout: GPP_TIMEOUT }, () => {
      const { stdout, stderr, status } = gpp(moveProgram(c).join("\n"));
      expect(status, stderr).toBe(0);
      expect(stdout.trim().split("\n")).toEqual(c.prints);
    });
  }
});

describe.runIf(hasGpp)("the template instances visual", () => {
  // Each call alone, every call that builds, and some mixes, as a learner might switch them on.
  const ok = TEMPLATE_CALLS.flatMap((c, i) => (c.instance ? [i] : []));
  const mixes = [...TEMPLATE_CALLS.map((_, i) => [i]), ok, [0, 1], [1, 4, 5], [0, 2, 6], [3, 5]];
  for (const calls of mixes) {
    it(
      `writes the copies g++ writes for ${calls.map((i) => TEMPLATE_CALLS[i].call).join(", ")}`,
      { timeout: GPP_TIMEOUT },
      () => {
        const want = build(calls);
        const code = [...TEMPLATE_LINES, ...want.lines].join("\n");
        // At -O0 nothing is inlined, so each copy is a function of its own in the object file.
        const { stdout, stderr, status } = runShell(
          [
            "cat > prog.cpp <<'BEDROCK_CPP_END'",
            code,
            "BEDROCK_CPP_END",
            "g++ -std=c++20 -O0 -Wall -Wextra -Werror -c prog.cpp -o prog.o 2> errors.txt || { cat errors.txt >&2; exit 1; }",
            "nm -C prog.o | grep -o '[a-z]* biggest<.*' | sort",
            "g++ -o prog prog.o && ./prog",
          ].join("\n"),
        );
        if (want.error) {
          expect(status).not.toBe(0);
          for (const line of want.error) expect(stderr.replace(/note: +/g, "note: ")).toContain(line);
          return;
        }
        expect(status, stderr).toBe(0);
        const lines = stdout.trim().split("\n");
        const names = lines.slice(0, want.instances.length);
        expect(names).toEqual([...want.instances].sort());
        expect(lines.slice(want.instances.length)).toEqual(want.printed);
      },
    );
  }
});
