import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { ACCESSES, PAGE, PROCESSES, translate, type Kind } from "@/lib/viz/paging";
import { GCC_TIMEOUT, hasGcc } from "./support/c";
import { hasPython, runPython } from "./support/python";

/**
 * The page-table visual of the lesson on virtual memory: its arithmetic
 * against Python's, and its outcomes against Linux. A real process's maps
 * must list its regions in the visual's order with the visual's
 * permissions, and a C program that makes each kind of access the visual
 * refuses must be stopped by SIGSEGV, while one it allows runs to the end.
 * A page touched for the first time costs a page fault, counted by the
 * kernel itself.
 */

const isLinux = process.platform === "linux";
const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** Compiles a C program without sanitisers, which would catch the bad access first, and runs it. */
function runC(code: string) {
  const dir = mkdtempSync(join(tmpdir(), "bedrock-paging-"));
  dirs.push(dir);
  writeFileSync(join(dir, "prog.c"), code);
  const c = spawnSync("gcc", ["-std=c17", "-O0", "-w", "prog.c", "-o", "prog"], { cwd: dir, encoding: "utf8" });
  expect(c.status, c.stderr).toBe(0);
  const r = spawnSync("./prog", [], { cwd: dir, encoding: "utf8" });
  return { stdout: r.stdout, signal: r.signal, status: r.status };
}

describe("the page-table visual", () => {
  it("gives every target an outcome by the region and page it is in", () => {
    for (const p of PROCESSES) {
      for (const t of p.targets) {
        for (const access of ACCESSES) {
          const r = translate(p, t.address, access);
          if (t.label === "NULL") expect(r.outcome.kind).toBe("unmapped");
          else expect(r.region, `${p.title} ${t.label}`).not.toBeNull();
        }
      }
      // The regions run upwards without overlapping, as maps lists them.
      p.regions.forEach((r, i) => {
        expect(r.start % PAGE).toBe(0);
        expect(r.end % PAGE).toBe(0);
        if (i > 0) expect(r.start).toBeGreaterThanOrEqual(p.regions[i - 1].end);
      });
    }
    // The shared library's code and the program's own are one copy in memory; the rest is private.
    const [a, b] = PROCESSES;
    const frame = (p: (typeof PROCESSES)[number], label: string) => {
      const o = translate(p, p.targets.find((t) => t.label === label)!.address, "Read").outcome;
      return "frame" in o ? o.frame : null;
    };
    for (const shared of ["main", "printf"]) expect(frame(a, shared)).toBe(frame(b, shared));
    for (const own of ["counter", "a heap block", "a local"]) expect(frame(a, own)).not.toBe(frame(b, own));
  });

  it.runIf(hasPython)("splits each address and joins frame and offset as Python does", () => {
    const cases = PROCESSES.flatMap((p) =>
      p.targets.flatMap((t) => {
        const r = translate(p, t.address, "Read");
        return "frame" in r.outcome ? [{ address: t.address, frame: r.outcome.frame, r }] : [];
      }),
    );
    const [result] = runPython([
      {
        code: `cases = ${JSON.stringify(cases.map((c) => [c.address, c.frame]))}`,
        value: "[[a >> 12, a & 0xfff, (f << 12) | (a & 0xfff)] for a, f in cases]",
      },
    ]);
    const value = result.value;
    if (!value?.ok) throw new Error(`Python could not work out the translations: ${JSON.stringify(value)}`);
    const wanted = value.json as number[][];
    cases.forEach((c, i) => {
      const outcome = c.r.outcome as { physical: number };
      expect([c.r.page, c.r.offset, outcome.physical]).toEqual(wanted[i]);
    });
  });

  it.runIf(isLinux)("has the page size Linux has", () => {
    expect(spawnSync("getconf", ["PAGESIZE"], { encoding: "utf8" }).stdout.trim()).toBe(String(PAGE));
  });

  it.runIf(hasGcc && isLinux)(
    "lists its regions in the order and with the permissions of a real process's maps",
    { timeout: GCC_TIMEOUT },
    () => {
      const { stdout, status } = runC(`#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char *p = malloc(100);
    p[0] = 1;
    FILE *f = fopen("/proc/self/maps", "r");
    char line[512];
    while (fgets(line, sizeof line, f)) fputs(line, stdout);
    return 0;
}
`);
      expect(status).toBe(0);
      let seenCode = false;
      const kindOf = (line: string): Kind | null => {
        const [, perms] = line.split(/\s+/);
        if (line.endsWith("/prog")) {
          // The first page, before the code, holds the file's headers; read-only data comes after the code.
          if (perms === "r-xp") {
            seenCode = true;
            return "code";
          }
          return perms === "rw-p" ? "data" : seenCode ? "read-only data" : null;
        }
        if (line.endsWith("[heap]")) return "heap";
        if (/libc\.so/.test(line) && perms === "r-xp") return "library";
        if (line.endsWith("[stack]")) return "stack";
        return null;
      };
      const real = stdout
        .trim()
        .split("\n")
        .map((l) => ({ kind: kindOf(l.trim()), perms: l.split(/\s+/)[1] }))
        .filter((r) => r.kind !== null);
      // The first of each kind, in the order the kernel lists them.
      const firsts = real.filter((r, i) => real.findIndex((s) => s.kind === r.kind) === i);
      for (const p of PROCESSES) {
        expect(p.regions.map((r) => r.kind)).toEqual(firsts.map((r) => r.kind));
        for (const r of p.regions)
          expect(
            real.some((s) => s.kind === r.kind && s.perms === r.perms),
            r.kind,
          ).toBe(true);
      }
    },
  );

  it.runIf(hasGcc && isLinux)("refuses what Linux refuses, and allows what it allows", { timeout: GCC_TIMEOUT }, () => {
    const p = PROCESSES[0];
    const outcome = (label: string, access: (typeof ACCESSES)[number]) =>
      translate(p, p.targets.find((t) => t.label === label)!.address, access).outcome.kind;
    const program = (body: string) =>
      `#include <stdio.h>\n#include <stdlib.h>\n\nint counter = 7;\n\nint main(void) {\n    int local = 1;\n    char *block = malloc(100);\n${body}\n    puts("done");\n    return 0;\n}\n`;
    const runs: Array<[string, (typeof ACCESSES)[number], string]> = [
      ["NULL", "Read", '    volatile int *q = NULL;\n    printf("%d\\n", *q);'],
      ['"%d\\n"', "Write", "    char *s = (char *)\"%d\\n\";\n    s[0] = 'x';"],
      ["main", "Write", "    *(volatile char *)(void *)main = 0;"],
      ["main", "Read", '    printf("%d\\n", *(volatile unsigned char *)(void *)main > 256);'],
      ["counter", "Write", "    counter = 8;"],
      ["a heap block", "Write", "    block[0] = 1;"],
      ["a local", "Write", "    local = 2;"],
    ];
    for (const [label, access, body] of runs) {
      const r = runC(program(body));
      const refused = ["unmapped", "refused"].includes(outcome(label, access));
      if (refused) expect(r.signal, `${access} ${label}`).toBe("SIGSEGV");
      else expect(r.stdout, `${access} ${label}`).toContain("done");
    }
  });

  it.runIf(hasGcc && isLinux)(
    "costs a page fault for each page touched the first time",
    { timeout: GCC_TIMEOUT },
    () => {
      const { stdout, status } = runC(`#include <stdio.h>
#include <sys/mman.h>
#include <sys/resource.h>

static long faults(void) {
    struct rusage u;
    getrusage(RUSAGE_SELF, &u);
    return u.ru_minflt;
}

int main(void) {
    int pages = 64;
    char *p = mmap(NULL, pages * 4096, PROT_READ | PROT_WRITE, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    long before = faults();
    for (int i = 0; i < pages; i++) p[i * 4096] = 1;
    long first = faults() - before;
    before = faults();
    for (int i = 0; i < pages; i++) p[i * 4096] = 2;
    printf("%ld %ld\\n", first, faults() - before);
    return 0;
}
`);
      expect(status).toBe(0);
      const [first, again] = stdout.trim().split(" ").map(Number);
      const p = PROCESSES[0];
      const fresh = translate(p, p.targets.find((t) => t.label === "a new heap block")!.address, "Write");
      expect(fresh.outcome.kind).toBe("loaded");
      expect(first).toBeGreaterThanOrEqual(64);
      expect(first).toBeLessThan(64 + 16);
      expect(again).toBeLessThan(4);
    },
  );
});
