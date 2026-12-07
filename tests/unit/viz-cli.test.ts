import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { argvText, COMMAND_LINES, GREET, GREET_FILE, runGreet } from "@/lib/viz/cli";
import { hasPython } from "./support/python";

/**
 * The command line lesson's visual against real Python: greet.py run with
 * every command line it offers, comparing sys.argv, what argparse made of
 * the arguments, what reached standard output and standard error, and the
 * exit status.
 */

const PEEK = `${GREET.split("\nargs = parser.parse_args()\n")[0]}
import sys
print(sys.argv)
print(parser.parse_args())
`;

function python(source: string, args: string[]) {
  const folder = mkdtempSync(join(tmpdir(), "bedrock-cli-"));
  try {
    writeFileSync(join(folder, GREET_FILE), source);
    const r = spawnSync("python3", [GREET_FILE, ...args], {
      cwd: folder,
      encoding: "utf8",
      env: { PATH: process.env.PATH, LC_ALL: "C.UTF-8", NO_COLOR: "1", COLUMNS: "80" } as unknown as NodeJS.ProcessEnv,
    });
    return { stdout: r.stdout, stderr: r.stderr, status: r.status };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

describe.skipIf(!hasPython && !process.env.CI)("the command line visual", () => {
  for (const line of COMMAND_LINES) {
    it(`runs ${line} as Python does`, () => {
      const run = runGreet(line);
      const args = run.argv.slice(1);
      const real = python(GREET, args);
      expect(run.stdout, line).toBe(real.stdout);
      expect(run.stderr, line).toBe(real.stderr);
      expect(run.status, line).toBe(real.status);
      if (run.namespace !== null) {
        const peek = python(PEEK, args);
        expect(`${argvText(run.argv)}\n${run.namespace}\n`, line).toBe(peek.stdout);
      }
    });
  }
});
