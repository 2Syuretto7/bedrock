import { describe, expect, it } from "vitest";
import { PROGRAMS } from "@/lib/viz/sanitiser";
import { GCC_TIMEOUT, hasGcc } from "./support/c";
import { runShell } from "./support/shell";

/**
 * The sanitiser visual of the lesson on memory bugs against gcc: each
 * program is compiled with AddressSanitizer and run, and the report it
 * prints must name the error the visual names, the access, and the lines
 * the visual points to for the bad access, the free and the allocation.
 */

function asanRun(code: string) {
  return runShell(
    [
      "cat > prog.c <<'BEDROCK_C_END'",
      code,
      "BEDROCK_C_END",
      "gcc -std=c17 -O0 -g -fsanitize=address -fno-omit-frame-pointer -o prog prog.c >&2 && ASAN_OPTIONS=detect_leaks=1 ./prog",
    ].join("\n"),
  );
}

/** The line of prog.c named by the first frame in main after the given heading. */
function lineAfter(report: string, heading: RegExp): number | null {
  const at = report.search(heading);
  if (at < 0) return null;
  const m = /in main \S*prog\.c:(\d+)/.exec(report.slice(at));
  return m ? Number(m[1]) : null;
}

describe.runIf(hasGcc)("the sanitiser visual", () => {
  for (const program of PROGRAMS) {
    it(`reports "${program.title}" as AddressSanitizer does`, { timeout: GCC_TIMEOUT }, () => {
      const { stderr, status } = asanRun(program.lines.join("\n"));
      const r = program.report;
      expect(status).not.toBe(0);
      expect(stderr).toMatch(new RegExp(`ERROR: (Address|Leak)Sanitizer: ${r.error}`));
      if (r.error === "detected memory leaks") {
        expect(stderr).toContain(`${r.access} allocated from`);
        expect(lineAfter(stderr, /Direct leak/)).toBe(r.line);
      } else if (r.access === "free") {
        expect(lineAfter(stderr, /ERROR: AddressSanitizer/)).toBe(r.line);
      } else {
        expect(stderr).toContain(`${r.access} at`);
        expect(lineAfter(stderr, new RegExp(r.access))).toBe(r.line);
      }
      if (r.region) expect(stderr).toContain(`is located ${r.region}`);
      if (r.freedAt) expect(lineAfter(stderr, /freed by thread T0 here/)).toBe(r.freedAt);
      if (r.allocatedAt && r.error !== "detected memory leaks")
        expect(lineAfter(stderr, /allocated by thread T0 here/)).toBe(r.allocatedAt);
    });
  }
});

describe("the sanitiser visual's steps", () => {
  it("steps through lines of the program, and stops at the line the report names", () => {
    for (const program of PROGRAMS) {
      for (const step of program.steps) expect(step.line).toBeLessThanOrEqual(program.lines.length);
      const last = program.steps.at(-1)!;
      if (program.report.error !== "detected memory leaks") expect(last.line, program.title).toBe(program.report.line);
    }
  });
});
