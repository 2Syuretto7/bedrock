import { describe, expect, it } from "vitest";
import { HOME, PIPELINES, pipelineFlow, runSession, SESSIONS, VISITS } from "@/lib/viz/shell";
import { hasBash, runShell } from "./support/shell";

/**
 * The shell visuals against real bash: each session a line at a time, with
 * what it printed, where it left the learner and everything in the folder
 * after it, and every pipeline with every choice of stages switched on.
 */

const STEP = "@@step@@";
const CWD = "@@cwd@@";
const TREE = "@@tree@@";
const FOLDERS = "@@folders@@";

/** Single quotes for bash, so a line's own quotes reach it untouched. */
const quoted = (text: string) => `'${text.replaceAll("'", `'\\''`)}'`;

/** Runs the script in an empty work folder under a fresh home, written back as the visuals' home. */
function bash(script: string): string {
  const { stdout, stderr, status } = runShell(`printf '%s\\n' "$HOME"\n${script}`);
  expect(stderr, script).toBe("");
  expect(status, script).toBe(0);
  const [home, ...rest] = stdout.split("\n");
  return rest.join("\n").replaceAll(home, HOME);
}

describe("the shell sessions", () => {
  it("has bash to check them with", () => expect(hasBash).toBe(true));

  for (const [name, commands] of Object.entries(SESSIONS)) {
    it(`"${name}" prints, moves and leaves the folder as bash does`, () => {
      const script = commands
        .map((command) =>
          [
            `printf '%s\\n' ${quoted(STEP)}`,
            command,
            `printf '%s\\n' ${quoted(CWD)}`,
            "pwd",
            `printf '%s\\n' ${quoted(TREE)}`,
            `(cd "$HOME/work" && find . | sort)`,
            `printf '%s\\n' ${quoted(FOLDERS)}`,
            `(cd "$HOME/work" && find . -type d | sort)`,
          ].join("\n"),
        )
        .join("\n");
      const real = bash(script).split(`${STEP}\n`).slice(1);
      const steps = runSession(commands);
      expect(real.length).toBe(steps.length);
      for (const [i, step] of steps.entries()) {
        const [printed, rest] = real[i].split(`${CWD}\n`);
        const [cwd, trees] = rest.split(`${TREE}\n`);
        const [tree, folders] = trees.split(`${FOLDERS}\n`);
        const where = `${name}: ${step.command}`;
        expect(step.printed, where).toBe(printed);
        expect(step.cwd, where).toBe(cwd.replace(/\n$/, ""));
        expect(step.tree, where).toEqual(tree.split("\n").filter((l) => l !== ""));
        expect(step.folders, where).toEqual(folders.split("\n").filter((l) => l !== ""));
      }
    });
  }
});

describe("the pipelines", () => {
  for (const [name, stages] of Object.entries(PIPELINES)) {
    it(`"${name}" gives what bash gives after every stage, with any stages switched off`, () => {
      const switchable = stages.length - 1;
      const cases: boolean[][] = [];
      for (let mask = 0; mask < 2 ** switchable; mask++) {
        cases.push([true, ...Array.from({ length: switchable }, (_, i) => Boolean(mask & (1 << i)))]);
      }
      const lines: string[] = [`printf '%s' ${quoted(VISITS)} > visits.log`];
      const expected: string[] = [];
      for (const on of cases) {
        const flow = pipelineFlow(stages, on);
        for (const [i, part] of flow.entries()) {
          const line = flow
            .slice(0, i + 1)
            .map((p) => p.stage)
            .join(" | ");
          lines.push(line, `printf '%s\\n' ${quoted(STEP)}`);
          expected.push(part.out);
        }
      }
      const real = bash(lines.join("\n")).split(`${STEP}\n`).slice(0, -1);
      expect(real).toEqual(expected);
    });
  }
});
