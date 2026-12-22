import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Runs a shell session as a learner would type it, with real bash and Git,
 * in an empty folder of its own: the check behind every shell question and
 * the shell and Git visuals. Git is set up as the lessons say it is, with
 * the first branch called main, one author and a fixed clock, so its
 * commit ids come out the same on every run; sort and ls order as C does.
 */

export type ShellResult = { stdout: string; stderr: string; status: number | null };

export const hasBash = spawnSync("bash", ["--version"]).status === 0;
export const hasGit = spawnSync("git", ["--version"]).status === 0;
const gitVersion = /git version (\d+)\.(\d+)/.exec(spawnSync("git", ["--version"]).stdout?.toString() ?? "");
/**
 * Git 2.48 or later, as CI runs: its first fetch from a remote records the
 * branch the remote's HEAD is on as origin/HEAD, as a clone does, and the
 * remotes visual shows what it does.
 */
export const hasCurrentGit =
  gitVersion !== null && (Number(gitVersion[1]) > 2 || (Number(gitVersion[1]) === 2 && Number(gitVersion[2]) >= 48));

/** The author and the clock Git is given, here and in the visuals that show commit ids. */
export const GIT_AUTHOR = { name: "Arnav", email: "arnav@example.com" };
/** Seconds since 1970 of the first commit's time; each later Git command's clock is the same, so ids depend on content alone. */
export const GIT_TIME = 1_767_225_600;

export function shellEnv(home: string): NodeJS.ProcessEnv {
  const env: Record<string, string | undefined> = {
    PATH: process.env.PATH,
    HOME: home,
    LC_ALL: "C",
    LANG: "C",
    TERM: "dumb",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: join(home, ".gitconfig-none"),
    GIT_CONFIG_COUNT: "4",
    GIT_CONFIG_KEY_0: "init.defaultBranch",
    GIT_CONFIG_VALUE_0: "main",
    GIT_CONFIG_KEY_1: "advice.detachedHead",
    GIT_CONFIG_VALUE_1: "false",
    GIT_CONFIG_KEY_2: "color.ui",
    GIT_CONFIG_VALUE_2: "false",
    GIT_CONFIG_KEY_3: "merge.conflictStyle",
    GIT_CONFIG_VALUE_3: "merge",
    GIT_AUTHOR_NAME: GIT_AUTHOR.name,
    GIT_AUTHOR_EMAIL: GIT_AUTHOR.email,
    GIT_COMMITTER_NAME: GIT_AUTHOR.name,
    GIT_COMMITTER_EMAIL: GIT_AUTHOR.email,
    GIT_AUTHOR_DATE: `@${GIT_TIME} +0000`,
    GIT_COMMITTER_DATE: `@${GIT_TIME} +0000`,
  };
  return env as NodeJS.ProcessEnv;
}

/**
 * Runs the session in a fresh, empty folder, which it then removes. A session has ten seconds;
 * a visual's test that compiles C++ may allow g++ longer on a busy machine.
 */
export function runShell(script: string, timeout = 10_000): ShellResult {
  const home = mkdtempSync(join(tmpdir(), "bedrock-shell-"));
  const work = join(home, "work");
  try {
    spawnSync("mkdir", ["-p", work]);
    const r = spawnSync("bash", ["--noprofile", "--norc", "-c", script], {
      cwd: work,
      env: shellEnv(home),
      encoding: "utf8",
      timeout,
    });
    return { stdout: r.stdout ?? "", stderr: r.stderr ?? "", status: r.status };
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

/**
 * Runs one session as runShell does, without waiting on it. The limit only ends a session that
 * would never end by itself: beside many others on a busy machine, CMake or a C++ build that
 * takes two seconds alone can take more than ten.
 */
function runShellAsync(script: string): Promise<ShellResult> {
  const home = mkdtempSync(join(tmpdir(), "bedrock-shell-"));
  const work = join(home, "work");
  spawnSync("mkdir", ["-p", work]);
  return new Promise((resolve) => {
    const child = spawn("bash", ["--noprofile", "--norc", "-c", script], {
      cwd: work,
      env: shellEnv(home),
      timeout: 60_000,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (d: string) => (stdout += d));
    child.stderr.setEncoding("utf8").on("data", (d: string) => (stderr += d));
    child.on("close", (status) => {
      rmSync(home, { recursive: true, force: true });
      resolve({ stdout, stderr, status });
    });
  });
}

/** Runs many sessions, several at once, each in a fresh, empty folder; results come back in order. */
export async function runShells(scripts: string[]): Promise<ShellResult[]> {
  const results: ShellResult[] = new Array(scripts.length);
  let next = 0;
  const worker = async () => {
    while (next < scripts.length) {
      const i = next++;
      results[i] = await runShellAsync(scripts[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism()) }, worker));
  return results;
}
