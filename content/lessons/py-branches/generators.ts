import "server-only";
import { number, quick, shell, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { runGitSession } from "@/lib/viz/git";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const BRANCHES = ["feature", "fix", "docs", "exp", "tidy"];
const FILES = ["b.txt", "c.txt", "notes.md", "plan.md", "test.py", "data.csv"];

/** A repository with one commit holding a.txt. */
const START = ["git init -q", "echo 1 > a.txt", "git add a.txt", 'git commit -q -m "One"'];

/** Distinct wrong answers, none of them the right one, as many as there are up to three. */
const others = (right: string, wrong: string[]) => [...new Set(wrong)].filter((w) => w !== right).slice(0, 3);

function until<T>(rng: Rng, make: (rng: Rng) => T, ok: (t: T) => boolean): T {
  for (;;) {
    const t = make(rng);
    if (ok(t)) return t;
  }
}

/** A commit that adds one file, as three lines. */
const adding = (file: string, message: string) => [
  `echo x > ${file}`,
  `git add ${file}`,
  `git commit -q -m "${message}"`,
];

const last = (commands: string[]) => runGitSession(commands).at(-1)!;

const templates: Generator[] = [
  // Branches.
  quick({
    id: "py.git.branch-list",
    concept: "py.git-branches",
    slot: "br-switch",
    seconds: 45,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const names = r.shuffle(BRANCHES).slice(0, r.int(2, 3));
          const steps = names.map((n) => (r.pick([true, false]) ? `git branch ${n}` : `git switch -q -c ${n}`));
          const back = r.pick(["main", ...names]);
          const commands = [
            ...START,
            ...steps,
            ...(r.pick([true, false]) ? [`git switch -q ${back}`] : []),
            "git branch",
          ];
          const right = last(commands).printed.replace(/\n$/, "");
          const all = ["main", ...names].sort();
          const current = last(commands).current;
          const starred = (at: string, order: string[]) => order.map((b) => `${b === at ? "*" : " "} ${b}`).join("\n");
          const wrong = others(right, [
            starred("main", all),
            starred(names.at(-1)!, all),
            starred(current, ["main", ...names]),
            starred(
              current,
              all.filter((b) => b !== "main"),
            ),
            starred(names[0], all),
          ]);
          return { commands, right, wrong, current };
        },
        (m) => m.wrong.length === 3,
      );
      const item = shell(lines(made.commands), made.right, {
        explanation: `git branch name makes a branch without moving to it, and git switch -c makes one and moves to it. git branch lists every branch in order of name, starring the current one: ${made.current}.`,
        hints: ["Which lines move HEAD?", "In what order does git branch list the names?"],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  quick({
    id: "py.git.which-files",
    concept: "py.git-branches",
    slot: "br-switch",
    seconds: 50,
    make(rng) {
      const [branch] = rng.shuffle(BRANCHES);
      const [x, y, z] = rng.shuffle(FILES);
      const onMain = rng.pick([true, false]);
      const end = rng.pick(["main", branch]);
      const commands = [
        ...START,
        `git switch -q -c ${branch}`,
        ...adding(x, "Add one"),
        ...adding(y, "Add another"),
        "git switch -q main",
        ...(onMain ? adding(z, "Add on main") : []),
        ...(end === "main" ? [] : [`git switch -q ${branch}`]),
        "ls",
      ];
      const right = last(commands).printed.replace(/\n$/, "");
      const sorted = (fs: string[]) => [...fs].sort().join("\n");
      const wrong = others(right, [
        sorted(["a.txt", x, y, ...(onMain ? [z] : [])]),
        sorted(["a.txt", ...(onMain ? [z] : [])]),
        sorted(["a.txt", x, y]),
        sorted(["a.txt", y]),
        "a.txt",
        sorted(["a.txt", x]),
        sorted([x, y]),
      ]);
      const item = shell(lines(commands), right, {
        explanation: `The folder holds the files of the commit the current branch names, ${end}. ${x} and ${y} were committed on ${branch} only${
          onMain ? `, and ${z} on main only` : ""
        }.`,
        hints: ["Which branch are you on at the end?", "Which files were committed on that branch?"],
      });
      return { ...item, wrong };
    },
  }),
  short({
    id: "py.git.log-count",
    concept: "py.git-branches",
    slot: "br-branches",
    seconds: 55,
    make(rng) {
      const [branch] = rng.shuffle(BRANCHES);
      const files = rng.shuffle(FILES);
      const before = rng.int(0, 1);
      const onBranch = rng.int(1, 3);
      const after = rng.int(0, 2);
      const end = rng.pick(["main", branch]);
      let f = 0;
      const commits = (k: number, what: string) =>
        Array.from({ length: k }, (_, i) => adding(files[f++], `${what} ${i + 1}`)).flat();
      const commands = [
        ...START,
        ...commits(before, "Main"),
        `git switch -q -c ${branch}`,
        ...commits(onBranch, "Branch"),
        "git switch -q main",
        ...commits(after, "Later"),
        ...(end === "main" ? [] : [`git switch -q ${branch}`]),
        "git log --oneline | wc -l",
      ];
      const n = 1 + before + (end === "main" ? after : onBranch);
      return number("What does this session print?", n, {
        code: lines(commands),
        lang: "shell",
        run: "stdout",
        explanation: `git log lists the history of the current branch, ${end}: the ${1 + before} commit${before ? "s" : ""} made before ${branch} split off${
          (end === "main" ? after : onBranch) === 0
            ? ""
            : `, and the ${end === "main" ? after : onBranch} made on ${end} after`
        }: ${n}.`,
        hints: ["Which branch is HEAD on at the end?", "Which commits can that branch's commit reach?"],
      });
    },
  }),

  // Merging.
  quick({
    id: "py.git.merge-count",
    concept: "py.git-merge",
    slot: "br-merge",
    seconds: 50,
    make(rng) {
      const [branch] = rng.shuffle(BRANCHES);
      const files = rng.shuffle(FILES);
      const onBranch = rng.int(1, 2);
      const onMain = rng.int(0, 2);
      const commands = [
        ...START,
        `git switch -q -c ${branch}`,
        ...files.slice(0, onBranch).flatMap((file, i) => adding(file, `Branch ${i + 1}`)),
        "git switch -q main",
        ...files.slice(onBranch, onBranch + onMain).flatMap((file, i) => adding(file, `Main ${i + 1}`)),
        `git merge -q -m "Merge" ${branch}`,
        "git rev-list --count HEAD",
      ];
      // What the session holds just before the count: every commit HEAD can reach.
      const n = last(commands.slice(0, -1)).log.length;
      const right = String(n);
      const wrong = others(right, [String(n - 1), String(n + 1), String(1 + onBranch), String(1 + onMain)]).filter(
        (w) => w !== "0",
      );
      const item = shell(lines(commands), right, {
        explanation:
          onMain === 0
            ? `main had no commit of its own, so the merge is a fast-forward and makes no commit: the first commit and the ${onBranch} on ${branch}, ${n}.`
            : `Both sides have commits, so the merge makes a merge commit: the first commit, ${onBranch} on ${branch}, ${onMain} on main, and the merge commit, ${n}.`,
        hints: ["Is this a fast-forward?", "git rev-list --count counts every commit HEAD can reach."],
      });
      return { ...item, wrong };
    },
  }),
  quick({
    id: "py.git.parents",
    concept: "py.git-merge",
    slot: "br-merge",
    seconds: 45,
    make(rng) {
      const [branch] = rng.shuffle(BRANCHES);
      const [x, y] = rng.shuffle(FILES);
      const diverged = rng.pick([true, false]);
      const commands = [
        ...START,
        `git switch -q -c ${branch}`,
        ...adding(x, "On the branch"),
        "git switch -q main",
        ...(diverged ? adding(y, "On main") : []),
        `git merge -q -m "Merge" ${branch}`,
        "git cat-file -p HEAD | grep -c parent",
      ];
      const right = diverged ? "2" : "1";
      const item = shell(lines(commands), right, {
        explanation: diverged
          ? "Both branches have a commit the other lacks, so the merge makes a commit with two parents."
          : `main has nothing ${branch} lacks, so the merge is a fast-forward: HEAD's commit is ${branch}'s, which has one parent.`,
        hints: ["Did main get a commit of its own after the branch split off?"],
      });
      return { ...item, wrong: others(right, ["1", "2", "0", "3"]) };
    },
  }),
  short({
    id: "py.git.clean-merge",
    concept: "py.git-merge",
    slot: "br-conflict",
    seconds: 75,
    make(rng) {
      const base = ["a", "b", "c", "d", "e"];
      const [i, j] = until(
        rng,
        (r) => [r.int(0, 4), r.int(0, 4)] as const,
        ([p, q]) => Math.abs(p - q) >= 2,
      );
      const [mark, other] = rng.shuffle(["X", "Y", "Z", "Q"]);
      const ours = base.map((l, k) => (k === i ? mark : l));
      const theirs = base.map((l, k) => (k === j ? other : l));
      const merged = base.map((l, k) => (k === i ? mark : k === j ? other : l));
      const commands = [
        "git init -q",
        `printf '%s\\n' ${base.join(" ")} > f.txt`,
        "git add f.txt",
        'git commit -q -m "Base"',
        "git switch -q -c feature",
        `printf '%s\\n' ${theirs.join(" ")} > f.txt`,
        "git add f.txt",
        'git commit -q -m "Feature"',
        "git switch -q main",
        `printf '%s\\n' ${ours.join(" ")} > f.txt`,
        "git add f.txt",
        'git commit -q -m "Main"',
        'git merge -q -m "Merge" feature > /dev/null',
        "cat f.txt",
      ];
      return shell(lines(commands), merged.join("\n"), {
        explanation: `main changed line ${i + 1} and feature line ${j + 1}, with at least one unchanged line between, so there is no conflict and the merge takes each change from the side that made it.`,
        hints: ["Which line did each side change?", "Are the two changes next to each other?"],
      });
    },
  }),
];

export const generators = generated(templates);
