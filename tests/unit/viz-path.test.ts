import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { COMMANDS, PATHS, PROGRAMS, search, WORK } from "@/lib/viz/path";
import { hasBash } from "./support/shell";

/**
 * The PATH visual of the lesson on the environment against real bash: its
 * folders and programs are made under a folder of their own, and every
 * command under every PATH must run the program the visual says, print what
 * it says, complain as it says and leave the status it says.
 */

const root = mkdtempSync(join(tmpdir(), "bedrock-path-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const real = (p: string) => join(root, p);

describe.runIf(hasBash && process.platform === "linux")("the PATH visual", () => {
  for (const [path, p] of Object.entries(PROGRAMS)) {
    mkdirSync(dirname(real(path)), { recursive: true });
    writeFileSync(real(path), `#!/bin/sh\necho '${p.prints}'\n`);
    chmodSync(real(path), p.exec ? 0o755 : 0o644);
  }
  mkdirSync(real(WORK), { recursive: true });

  for (const { title, path } of PATHS) {
    for (const name of COMMANDS) {
      it(`finds ${name} with ${title.toLowerCase()} PATH as bash does`, () => {
        const wanted = search(name, path);
        const PATH = path
          .split(":")
          .map((d) => real(d))
          .join(":");
        const r = spawnSync("/bin/bash", ["--noprofile", "--norc", "-c", `PATH='${PATH}'; ${name}`], {
          cwd: real(WORK),
          encoding: "utf8",
          env: { LC_ALL: "C" } as unknown as NodeJS.ProcessEnv,
        });
        expect(r.status).toBe(wanted.status);
        expect(r.stdout).toBe(wanted.printed);
        if (wanted.error) expect(r.stderr.replaceAll(root, "")).toContain(wanted.error);
        else expect(r.stderr).toBe("");
      });
    }
  }
});
