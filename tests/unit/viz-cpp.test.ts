import { describe, expect, it } from "vitest";
import { seeded } from "@/engine/review/random";
import { LIFETIME_PROGRAMS, printedAfter } from "@/lib/viz/lifetimes";
import { ASM, ASM_FLAGS, FUNCTIONS, LEVELS, packed, SOURCE } from "@/lib/viz/asm";
import { COUNT, draw, LAYOUTS, LINE, STRUCTS } from "@/lib/viz/layout";
import { MOVE_CASES, moveProgram } from "@/lib/viz/moves";
import { DTYPES, offset, ORDERS, SHAPES, valueAt, view, VIEWS } from "@/lib/viz/strides";
import { BUILDS, SANITISE_FLAGS, UB_FLAGS, UB_PROGRAMS } from "@/lib/viz/ub";
import { build, TEMPLATE_CALLS, TEMPLATE_LINES } from "@/lib/viz/templates";
import { allowed, EMPTY, run, VECTOR_OPS, type VectorOp } from "@/lib/viz/vector";
import { GPP_TIMEOUT, hasGpp } from "./support/cpp";
import { hasPython, runPython } from "./support/python";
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

describe.runIf(hasGpp)("the cache lines visual", () => {
  for (const s of STRUCTS) {
    it(`lays ${s.name} out as g++ does`, { timeout: GPP_TIMEOUT }, () => {
      const code = [
        "#include <cstddef>",
        "#include <cstdio>",
        `struct ${s.name} {`,
        ...s.fields.map((f) => `    ${f.type} ${f.name};`),
        "};",
        "int main() {",
        `    std::printf("%zu\\n", sizeof(${s.name}));`,
        ...s.fields.map((f) => `    std::printf("%zu %zu\\n", sizeof(${f.type}), offsetof(${s.name}, ${f.name}));`),
        "}",
      ].join("\n");
      const { stdout, stderr, status } = gpp(code);
      expect(status, stderr).toBe(0);
      expect(stdout.trim().split("\n")).toEqual([String(s.size), ...s.fields.map((f) => `${f.size} ${f.offset}`)]);
    });

    // Every choice of fields, in both layouts: the lines a real loop's addresses fall in.
    const subsets = Array.from({ length: 2 ** s.fields.length - 1 }, (_, m) =>
      s.fields.filter((_, i) => ((m + 1) >> i) & 1).map((f) => f.name),
    );
    for (const layout of LAYOUTS) {
      it(
        `fetches the lines real addresses fall in, for ${s.name} as ${layout.toLowerCase()}`,
        { timeout: GPP_TIMEOUT },
        () => {
          const aos = layout === "Array of structs";
          const lines = (fields: string[]) =>
            [
              "{",
              "    std::set<std::uintptr_t> lines;",
              `    for (int i = 0; i < ${COUNT}; ++i) {`,
              ...fields.map((f) => {
                const at = aos ? `items[i].${f}` : `${f}[i]`;
                return `        lines.insert(reinterpret_cast<std::uintptr_t>(&${at}) / ${LINE}); lines.insert((reinterpret_cast<std::uintptr_t>(&${at}) + sizeof(${at}) - 1) / ${LINE});`;
              }),
              "    }",
              '    std::printf("%zu\\n", lines.size());',
              "}",
            ].join("\n");
          const code = [
            "#include <cstdint>",
            "#include <cstdio>",
            "#include <set>",
            `struct ${s.name} {`,
            ...s.fields.map((f) => `    ${f.type} ${f.name};`),
            "};",
            // Each block starts on a line, as the visual draws it.
            ...(aos
              ? [`alignas(${LINE}) ${s.name} items[${COUNT}];`]
              : s.fields.map((f) => `alignas(${LINE}) ${f.type} ${f.name}[${COUNT}];`)),
            "int main() {",
            ...subsets.map(lines),
            "}",
          ].join("\n");
          const { stdout, stderr, status } = gpp(code);
          expect(status, stderr).toBe(0);
          expect(stdout.trim().split("\n")).toEqual(
            subsets.map((read) => String(draw(s, layout, read).fetched / LINE)),
          );
        },
      );
    }
  }
});

describe.runIf(hasGpp)("the assembly visual", () => {
  for (const fn of FUNCTIONS) {
    it(`shows g++'s own assembly of ${fn} at every level`, { timeout: GPP_TIMEOUT }, () => {
      const script = LEVELS.map((level) =>
        [
          "cat > one.cpp <<'BEDROCK_CPP_END'",
          SOURCE[fn],
          "BEDROCK_CPP_END",
          // Directives and the function's begin and end labels left out, names demangled, tabs made spaces.
          `g++ ${level} ${ASM_FLAGS} -o - one.cpp | grep -vE '^\\s+\\.|^\\.LF[BE][0-9]+:|^\\s*$' | c++filt | sed -E 's/^\\t/    /; s/\\t/ /g'`,
          "echo BEDROCK_LEVEL_END",
        ].join("\n"),
      ).join("\n");
      const { stdout, stderr, status } = runShell(script);
      expect(status, stderr).toBe(0);
      const listings = stdout.split("BEDROCK_LEVEL_END\n").slice(0, LEVELS.length);
      for (const [i, level] of LEVELS.entries())
        expect(listings[i].trimEnd().split("\n"), `${fn} ${level}`).toEqual(ASM[fn][level]);
    });
  }

  it("says what the lesson says of each: the int sum and fast-math's float sum are vectorised at -O3, the plain float sum never", () => {
    expect(packed(ASM.sum["-O2"])).toEqual([]);
    expect(packed(ASM.sum["-O3"])).toContain("paddd");
    expect(packed(ASM.total["-O3"])).toEqual([]);
    expect(packed(ASM.total["-O3 -ffast-math"])).toContain("addps");
    expect(ASM.square["-O1"].map((l) => l.trim())).toEqual(["square(int):", "imul edi, edi", "mov eax, edi", "ret"]);
  });
});

describe.runIf(hasGpp)("the undefined behaviour visual", () => {
  for (const program of UB_PROGRAMS) {
    for (const build of BUILDS) {
      it(`shows what g++ ${build}'s build of "${program.name}" does`, { timeout: GPP_TIMEOUT }, () => {
        const flags = `${build} ${UB_FLAGS}${build.includes("sanitize") ? ` ${SANITISE_FLAGS}` : ""}`;
        // As a terminal shows it: standard output a line at a time, so nothing printed before an error is lost.
        const { stdout, stderr, status } = runShell(
          [
            "cat > prog.cpp <<'BEDROCK_CPP_END'",
            program.lines.join("\n"),
            "BEDROCK_CPP_END",
            `g++ ${flags} -Werror -o prog prog.cpp >&2 || exit 99`,
            "timeout 2 stdbuf -oL ./prog 2>&1",
            'echo "exit $?"',
          ].join("\n"),
        );
        expect(status, stderr).toBe(0);
        const lines = stdout.trimEnd().split("\n");
        const exit = lines.pop();
        const want = program.runs[build];
        expect(
          lines.filter((l) => l !== ""),
          stdout,
        ).toEqual(want.printed);
        if (!want.stops) expect(exit).toBe("exit 124");
        else expect(exit).not.toBe("exit 124");
      });
    }
  }
});

describe.runIf(hasPython)("the strides visual", () => {
  it("gives each view the shape, strides, contiguity and bytes NumPy gives it", () => {
    const cases = SHAPES.flatMap((shape) =>
      DTYPES.flatMap((d) => ORDERS.flatMap((order) => VIEWS.map((name) => ({ shape, dtype: d.name, order, name })))),
    );
    const code = `import json
import numpy as np

def describe(shape, dtype, order, name):
    a = np.arange(shape[0] * shape[1], dtype=dtype).reshape(shape, order=order)
    v = {"a": a, "a.T": a.T, "a[:, ::2]": a[:, ::2], "a[1:, :]": a[1:, :]}[name]
    start = a.__array_interface__["data"][0]
    at = lambda i, j: v[i:, j:].__array_interface__["data"][0] - start
    return {
        "shape": list(v.shape),
        "strides": list(v.strides),
        "c": bool(v.flags.c_contiguous),
        "f": bool(v.flags.f_contiguous),
        "values": [[int(v[i, j]) for j in range(v.shape[1])] for i in range(v.shape[0])],
        "bytes": [[at(i, j) for j in range(v.shape[1])] for i in range(v.shape[0])],
    }
`;
    const jobs = cases.map((c) => ({
      code,
      value: `describe((${c.shape.replace(" × ", ", ")}), "${c.dtype}", "${c.order}", "${c.name}")`,
    }));
    const results = runPython(jobs);
    for (const [k, c] of cases.entries()) {
      const r = results[k].value;
      expect(r, `${JSON.stringify(c)}: NumPy is needed to check the strides visual`).toMatchObject({ ok: true });
      if (!r?.ok) continue;
      const v = view(c.shape, c.dtype, c.order, c.name);
      const rows = Array.from({ length: v.shape[0] }, (_, i) => i);
      const cols = Array.from({ length: v.shape[1] }, (_, j) => j);
      expect(
        {
          shape: v.shape,
          strides: v.strides,
          c: v.cContiguous,
          f: v.fContiguous,
          values: rows.map((i) => cols.map((j) => valueAt(v, i, j))),
          bytes: rows.map((i) => cols.map((j) => offset(v, i, j))),
        },
        JSON.stringify(c),
      ).toEqual(r.json);
    }
  });
});
