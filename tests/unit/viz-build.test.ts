import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { PROJECTS } from "@/lib/viz/build";
import { GCC_TIMEOUT, hasGcc } from "./support/c";

/**
 * The build visual of the lesson on compiling and linking against gcc and
 * nm: each project's files are written to a folder of their own, compiled
 * to object files, listed with nm and linked, and every step must be what
 * the visual shows: the end of the preprocessed text, each object file's
 * symbols with their letters, and the program's output or the linker's
 * error.
 */

const hasNm = spawnSync("nm", ["--version"]).status === 0;
const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

function run(cmd: string, args: string[], cwd: string) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", env: { ...process.env, LC_ALL: "C" } });
  return { stdout: r.stdout, stderr: r.stderr, status: r.status };
}

describe.runIf(hasGcc && hasNm)("the build visual", () => {
  for (const project of PROJECTS) {
    it(`builds "${project.title}" as gcc and nm do`, { timeout: GCC_TIMEOUT }, () => {
      const dir = mkdtempSync(join(tmpdir(), "bedrock-build-"));
      dirs.push(dir);
      for (const f of project.files) writeFileSync(join(dir, f.name), f.lines.join("\n") + "\n");

      const pre = run("gcc", ["-std=c17", "-E", "-P", "main.c"], dir);
      expect(pre.status).toBe(0);
      const lines = pre.stdout.replace(/\n+$/, "").split("\n");
      expect(lines.slice(-project.preprocessed.length)).toEqual(project.preprocessed);

      for (const file of project.build) {
        const c = run("gcc", ["-std=c17", "-O0", "-c", file], dir);
        expect(c.stderr, file).toBe("");
        const object = file.replace(/\.c$/, ".o");
        const nm = run("nm", [object], dir);
        const symbols = nm.stdout
          .trim()
          .split("\n")
          .map((l) => l.trim().split(/\s+/).slice(-2))
          .map(([type, name]) => ({ type, name }));
        expect(symbols, object).toEqual(project.symbols[object]);
      }

      const objects = project.build.map((f) => f.replace(/\.c$/, ".o"));
      const link = run("gcc", [...objects, "-o", "prog"], dir);
      if (project.link.ok) {
        expect(link.status, link.stderr).toBe(0);
        expect(run("./prog", [], dir).stdout).toBe(`${project.link.output}\n`);
      } else {
        expect(link.status).not.toBe(0);
        expect(link.stderr).toContain(project.link.error);
      }
    });
  }
});
