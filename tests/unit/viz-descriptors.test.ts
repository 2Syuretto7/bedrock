import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { commandOf, FD_SCENARIOS, PROGRAM } from "@/lib/viz/descriptors";
import { hasBash } from "./support/shell";

/**
 * The descriptor visual of the lesson on files against real bash: each
 * scenario's command is run in a folder of its own, with a program that
 * writes a line to its output and a line to its errors, and what reaches
 * the terminal's output and errors, and what each file holds afterwards,
 * must be what the visual says.
 */

const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

describe.runIf(hasBash)("the descriptor visual", () => {
  for (const s of FD_SCENARIOS) {
    it(`runs "${commandOf(s)}" as bash does`, () => {
      const dir = mkdtempSync(join(tmpdir(), "bedrock-fds-"));
      dirs.push(dir);
      const program = join(dir, PROGRAM.name.replace("./", ""));
      writeFileSync(
        program,
        `#!/bin/sh\nprintf '${PROGRAM.out.replace("\n", "\\n")}'\nprintf '${PROGRAM.err.replace("\n", "\\n")}' >&2\n`,
      );
      chmodSync(program, 0o755);
      for (const [name, text] of Object.entries(s.before)) writeFileSync(join(dir, name), text);
      const r = spawnSync("bash", ["--noprofile", "--norc", "-c", commandOf(s)], { cwd: dir, encoding: "utf8" });
      expect(r.status).toBe(0);
      expect({ out: r.stdout, err: r.stderr }).toEqual(s.terminal);
      for (const [name, text] of Object.entries(s.files))
        expect(readFileSync(join(dir, name), "utf8"), name).toBe(text);
    });
  }

  it("shows the table after every redirection, and the shell's calls for each", () => {
    for (const s of FD_SCENARIOS) {
      expect(s.steps).toHaveLength(s.redirections.length + 2);
      for (const step of s.steps.slice(1, -1)) expect(step.calls.length).toBeGreaterThan(0);
      for (const step of s.steps) expect(Object.keys(step.table).map(Number).sort()).toEqual([0, 1, 2]);
    }
  });
});
