import { describe, expect, it } from "vitest";
import { blockAddress, MEMORY_PROGRAMS, snapshot } from "@/lib/viz/memory";
import { cSession, GCC_TIMEOUT, hasGcc } from "./support/c";
import { runShell } from "./support/shell";

/**
 * The stack and heap visual against gcc. Each program has a copy here that
 * does what it does and, at each step the visual shows, prints the frames
 * on its stack with their variables and the blocks on its heap with what
 * they hold, as snapshot() writes a step; what the program itself prints
 * comes out as a line starting "out:". Each copy is compiled with every
 * warning an error and the sanitisers on, so it never reads past a block or
 * after freeing one. Values the visual shows as "?" are printed as "?": C
 * gives them no value to print.
 */
const INSTRUMENTED: Record<string, string> = {
  "A block that outlives its function": `#include <stdio.h>
#include <stdlib.h>

static int *A;
static int *main_n;

static const char *name(int *p) {
    return p == A ? "A" : "?";
}

int *make(int n) {
    printf("main n=%d squares=? total=? | make n=%d xs=?\\n", *main_n, n);
    int *xs = malloc(n * sizeof(int));
    A = xs;
    printf("main n=%d squares=? total=? | make n=%d xs=%s | A=?,?,?,?\\n", *main_n, n, name(xs));
    for (int i = 0; i < n; i++) {
        xs[i] = i * i;
    }
    printf("main n=%d squares=? total=? | make n=%d xs=%s | A=%d,%d,%d,%d\\n", *main_n, n, name(xs), xs[0], xs[1], xs[2], xs[3]);
    return xs;
}

int main(void) {
    int n = 4;
    main_n = &n;
    printf("main n=%d squares=? total=?\\n", n);
    int *squares = make(n);
    const char *sq = name(squares);
    printf("main n=%d squares=%s total=? | A=%d,%d,%d,%d\\n", n, sq, squares[0], squares[1], squares[2], squares[3]);
    int total = squares[1] + squares[3];
    printf("main n=%d squares=%s total=%d | A=%d,%d,%d,%d\\n", n, sq, total, squares[0], squares[1], squares[2], squares[3]);
    free(squares);
    printf("main n=%d squares=%s total=%d | A freed\\n", n, sq, total);
    printf("out:%d\\n", total);
    printf("main n=%d squares=%s total=%d | A freed\\n", n, sq, total);
    return 0;
}`,
  Recursion: `#include <stdio.h>

static int depth = 0;
static int ns[8];
static int rets[8];
static int r_set = 0, r_val = 0;

static void snap(void) {
    if (r_set) {
        printf("main r=%d", r_val);
    } else {
        printf("main r=?");
    }
    for (int i = 0; i < depth; i++) {
        printf(" | fact n=%d", ns[i]);
        if (rets[i]) {
            printf(" returns=%d", rets[i]);
        }
    }
    printf("\\n");
}

int fact(int n) {
    ns[depth] = n;
    rets[depth] = 0;
    depth++;
    if (n <= 1) {
        rets[depth - 1] = 1;
        snap();
        depth--;
        return 1;
    }
    snap();
    int below = fact(n - 1);
    rets[depth - 1] = n * below;
    snap();
    depth--;
    return n * below;
}

int main(void) {
    snap();
    int r = fact(4);
    r_set = 1;
    r_val = r;
    printf("out:%d\\n", r);
    snap();
    return 0;
}`,
};

describe.runIf(hasGcc)("the stack and heap visual", () => {
  for (const program of MEMORY_PROGRAMS) {
    it(`"${program.title}" holds at each step what gcc's run of it holds`, { timeout: GCC_TIMEOUT }, () => {
      const code = INSTRUMENTED[program.title];
      expect(code, `${program.title} has an instrumented copy`).toBeDefined();
      const { stdout, stderr, status } = runShell(cSession(code));
      expect(stderr, code).toBe("");
      expect(status, code).toBe(0);
      const expected = program.steps.flatMap((step, i) => {
        const before = i > 0 ? program.steps[i - 1].printed : "";
        const out = step.printed.slice(before.length);
        return [
          ...(out
            ? out
                .replace(/\n$/, "")
                .split("\n")
                .map((l) => `out:${l}`)
            : []),
          snapshot(step),
        ];
      });
      expect(stdout.replace(/\n$/, "").split("\n")).toEqual(expected);
    });
  }
});

describe("the stack and heap visual's steps", () => {
  it("run lines of the program, keep main's frame at the bottom and only ever add to what is printed", () => {
    for (const program of MEMORY_PROGRAMS) {
      program.steps.forEach((step, i) => {
        expect(program.lines[step.line]?.trim(), `${program.title}, step ${i + 1}`).toBeTruthy();
        expect(step.stack[0].fn).toBe("main");
        if (i > 0) expect(step.printed.startsWith(program.steps[i - 1].printed)).toBe(true);
        for (const b of step.heap) expect(blockAddress(program, b.name) % 16).toBe(0);
      });
    }
  });
});
