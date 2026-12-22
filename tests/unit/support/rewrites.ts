import type { Kept } from "@/lib/viz/rewrite-history";
import { runShell } from "./shell";

const PART = "@@part@@";

/** What real Git holds after the setup, and after each command that follows it. */
export function keptByGit(setup: readonly string[], commands: readonly string[]): Kept[] {
  const look = [
    `echo '${PART}'`,
    "git symbolic-ref --short HEAD",
    "echo ..; git for-each-ref --format='%(refname:short) %(objectname)' refs/heads",
    // In the order they were made: the reflog of HEAD names each commit as it is made, a rebase's copies too.
    "echo ..; git reflog --format=%H | tac",
    "echo ..; git log --all --reflog --format='%H|%s|%P'",
    "echo ..; git diff --cached --name-only",
    "echo ..; ls",
  ].join("\n");
  const { stdout, stderr, status } = runShell(
    [...setup, look, ...commands.flatMap((c) => [`{ ${c}; } > /dev/null`, look])].join("\n"),
  );
  if (stderr || status !== 0) throw new Error(`${status}: ${stderr}`);
  const short = (id: string) => id.slice(0, 7);
  return stdout
    .split(`${PART}\n`)
    .slice(1)
    .map((part) => {
      const [on, heads, order, all, staged, files] = part.split("..\n").map((p) => p.trimEnd().split("\n"));
      const about = new Map(all.map((l) => l.split("|")).map(([id, message, of]) => [id, [message, of]]));
      return {
        on: on[0],
        branches: Object.fromEntries(heads.map((h) => h.split(" ")).map(([b, id]) => [b, short(id)])),
        commits: [...new Set(order)].map((id) => {
          const [message, of] = about.get(id)!;
          return [short(id), message, of ? of.split(" ").map(short).join(" ") : ""] as [string, string, string];
        }),
        staged: staged.join(" "),
        files: files.join(" "),
      };
    });
}
