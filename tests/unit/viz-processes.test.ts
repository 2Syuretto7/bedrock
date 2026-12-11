import { describe, expect, it } from "vitest";
import { checkSession, SCENARIOS } from "@/lib/viz/processes";
import { hasBash, runShell } from "./support/shell";

/**
 * The process visual against real bash: each scenario's command, run as
 * it says, prints what the visual's terminal shows and leaves the shell
 * with the exit status it shows. A command killed by a signal is run as a
 * process that sends itself that signal, as Ctrl-C would.
 */
describe.runIf(hasBash)("the process visual", () => {
  for (const s of SCENARIOS) {
    it(`"${s.title}" prints what it shows and leaves $? at ${s.status}`, () => {
      const { stdout, stderr } = runShell(checkSession(s));
      expect(stderr).toBe("");
      expect(stdout).toBe(`${s.prints ? `${s.prints}\n` : ""}${s.status}\n`);
    });
  }
});

describe("the process visual's steps", () => {
  it("keep the shell, process 100, at the top, and give every process a parent in the table or 1", () => {
    for (const s of SCENARIOS) {
      for (const step of s.steps) {
        expect(step.procs[0].pid).toBe(100);
        const pids = new Set(step.procs.map((p) => p.pid));
        for (const p of step.procs) expect(p.ppid === 1 || pids.has(p.ppid), `${s.title}: ${p.pid}`).toBe(true);
      }
      expect(
        s.steps.at(-1)!.procs.map((p) => p.pid),
        s.title,
      ).toEqual([100]);
      if (s.printsAt !== undefined) expect(s.printsAt).toBeLessThan(s.steps.length);
    }
  });
});
