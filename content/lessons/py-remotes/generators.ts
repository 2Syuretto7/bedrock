import "server-only";
import { number, quick, shell, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { runWorldSession } from "@/lib/viz/git";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const BRANCHES = ["feature", "fix", "docs", "tidy"];
const FILES = ["b.txt", "c.txt", "d.txt", "notes.md", "plan.md", "test.py", "data.csv"];

/** A shared repository, standing for one on a hosting service, and a project pushed to it from me. */
const SHARED = [
  "git init -q --bare hub.git",
  "git init -q me",
  "cd me",
  "echo 1 > a.txt",
  "git add a.txt",
  'git commit -q -m "One"',
  "git remote add origin ../hub.git",
  "git push -q -u origin main",
];

/** A second person's clone, made after me's first push. */
const CLONE = ["cd ..", "git clone -q hub.git you", "cd you"];

/** A repository of one commit holding a.txt. */
const START = ["git init -q", "echo 1 > a.txt", "git add a.txt", 'git commit -q -m "One"'];

/**
 * A commit that adds one file, holding the commit's message, as three
 * lines. Each file's text is its own, so Git never takes one file for
 * another renamed when it compares two commits.
 */
const adding = (file: string, message: string) => [
  `echo "${message}" > ${file}`,
  `git add ${file}`,
  `git commit -q -m "${message}"`,
];

/** Commits that each add one of the files, numbered after `what`. */
const commits = (files: string[], what: string) => files.flatMap((f, i) => adding(f, `${what} ${i + 1}`));

/** What the last line of a session prints, as the visual's model of Git works it out. */
const printed = (commands: string[]) => runWorldSession(commands).at(-1)!.printed.replace(/\n$/, "");

/** Distinct wrong answers, none of them the right one, as many as there are up to three. */
const others = (right: string, wrong: string[]) => [...new Set(wrong)].filter((w) => w !== right).slice(0, 3);

function until<T>(rng: Rng, make: (rng: Rng) => T, ok: (t: T) => boolean): T {
  for (;;) {
    const t = make(rng);
    if (ok(t)) return t;
  }
}

/** The status line for a branch so far ahead of origin/main and behind it. */
const statusLine = (ahead: number, behind: number) => {
  const counts = [ahead ? `ahead ${ahead}` : "", behind ? `behind ${behind}` : ""].filter(Boolean).join(", ");
  return `## main...origin/main${counts ? ` [${counts}]` : ""}`;
};

const templates: Generator[] = [
  // Remotes.
  quick({
    id: "py.git.remote-status",
    concept: "py.git-remotes",
    slot: "rm-sync",
    seconds: 70,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const files = r.shuffle(FILES);
          const theirs = r.int(0, 2);
          const mine = r.int(0, 2);
          const fetched = r.pick([true, false]);
          const commands = [
            ...SHARED,
            ...(theirs ? [...CLONE, ...commits(files.slice(0, theirs), "Theirs"), "git push -q", "cd ../me"] : []),
            ...commits(files.slice(theirs, theirs + mine), "Mine"),
            ...(fetched ? ["git fetch -q"] : []),
            "git status -sb",
          ];
          const right = printed(commands);
          const wrong = others(right, [
            statusLine(mine, fetched ? 0 : theirs),
            statusLine(theirs, mine),
            statusLine(mine + theirs, 0),
            statusLine(0, theirs + mine),
            statusLine(mine, theirs + 1),
            statusLine(mine + 1, fetched ? theirs : 0),
          ]);
          return { commands, right, wrong, theirs, mine, fetched };
        },
        (m) => m.theirs + m.mine > 0 && m.wrong.length === 3,
      );
      const { theirs, mine, fetched } = made;
      const item = shell(lines(made.commands), made.right, {
        explanation: `main is ahead by the ${mine} commit${mine === 1 ? "" : "s"} me made and never pushed. ${
          theirs === 0
            ? "Nobody else pushed, so origin/main has nothing main lacks."
            : fetched
              ? `The fetch moved origin/main to the ${theirs} commit${theirs === 1 ? "" : "s"} you pushed, so main is behind by ${theirs}.`
              : `you pushed ${theirs} commit${theirs === 1 ? "" : "s"}, but me never fetched, so its origin/main does not know of ${theirs === 1 ? "it" : "them"}.`
        }`,
        hints: ["Which commits has me made since its push?", "Has me heard from hub.git since you pushed?"],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  quick({
    id: "py.git.pull-files",
    concept: "py.git-remotes",
    slot: "rm-sync",
    seconds: 70,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const files = r.shuffle(FILES);
          const theirs = files.slice(0, r.int(1, 2));
          const mine = files.slice(theirs.length, theirs.length + r.int(0, 1));
          const how = r.pick(["fetch", "pull"] as const);
          const commands = [
            ...SHARED,
            ...CLONE,
            ...commits(theirs, "Theirs"),
            "git push -q",
            "cd ../me",
            ...commits(mine, "Mine"),
            how === "fetch" ? "git fetch -q" : mine.length ? "git pull -q --no-rebase" : "git pull -q",
            "ls",
          ];
          const sorted = (fs: string[]) => [...fs].sort().join("\n");
          const right = printed(commands);
          const wrong = others(right, [
            sorted(["a.txt", ...mine]),
            sorted(["a.txt", ...theirs, ...mine]),
            sorted(["a.txt", ...theirs]),
            sorted(["a.txt", ...mine, ...theirs.slice(1)]),
            sorted([...theirs, ...mine]),
            sorted(theirs),
          ]);
          return { commands, right, wrong, theirs, mine, how };
        },
        (m) => m.wrong.length === 3,
      );
      const { theirs, mine, how } = made;
      const item = shell(lines(made.commands), made.right, {
        explanation:
          how === "fetch"
            ? `A fetch downloads you's commits and moves origin/main, but leaves main and the folder alone: me's folder has only its own files.`
            : `The pull fetches you's commits and merges origin/main into main${mine.length ? ", with a merge commit since both sides have a commit" : ", a fast-forward"}, so ${theirs.join(" and ")} arrive${theirs.length === 1 ? "s" : ""} beside me's own files.`,
        hints: ["Does this line change the folder, or only origin/main?"],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  short({
    id: "py.git.hub-count",
    concept: "py.git-remotes",
    slot: "rm-sync",
    seconds: 80,
    make(rng) {
      const files = rng.shuffle(FILES);
      const theirs = rng.int(1, 2);
      const mine = rng.int(1, 2);
      const pulled = rng.pick([true, false]);
      const commands = [
        ...SHARED,
        ...CLONE,
        ...commits(files.slice(0, theirs), "Theirs"),
        "git push -q",
        "cd ../me",
        ...commits(files.slice(theirs, theirs + mine), "Mine"),
        ...(pulled ? ["git pull -q --no-rebase"] : []),
        "git push -q 2> /dev/null",
        "cd ../hub.git",
        "git rev-list --count main",
      ];
      const n = Number(printed(commands));
      return number("What does this session print?", n, {
        code: lines(commands),
        lang: "shell",
        run: "stdout",
        explanation: pulled
          ? `The pull merges you's ${theirs} commit${theirs === 1 ? "" : "s"} into main with a merge commit, so main can reach hub.git's main and the push is a fast-forward: One, ${theirs} from you, ${mine} from me and the merge, ${n}.`
          : `hub.git's main has you's commit${theirs === 1 ? "" : "s"}, which me lacks, so me's push is turned away, and hub.git keeps One and the ${theirs} from you: ${n}.`,
        hints: ["Does me's main have every commit hub.git's main has when it pushes?"],
      });
    },
  }),

  // Pull requests.
  quick({
    id: "py.git.pr-count",
    concept: "py.git-pull-requests",
    slot: "pr-open",
    seconds: 55,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const [branch] = r.shuffle(BRANCHES);
          const files = r.shuffle(FILES);
          const k = r.int(1, 3);
          const m = r.int(0, 2);
          const update = r.pick([true, false]);
          const commands = [
            ...START,
            `git switch -q -c ${branch}`,
            ...commits(files.slice(0, k), "Branch"),
            "git switch -q main",
            ...commits(files.slice(k, k + m), "Main"),
            ...(update ? [`git switch -q ${branch}`, 'git merge -q -m "Update from main" main'] : []),
            `git log --oneline main..${branch} | wc -l`,
          ];
          const merged = update && m > 0 ? 1 : 0;
          const right = String(k + merged);
          const wrong = others(
            right,
            [k + m + merged, k + m, k + merged + 1, m, k + 1 + m + merged, Math.max(k - 1, 0) + merged].map(String),
          ).filter((w) => w !== "0" || right === "0");
          return { commands, right, wrong, branch, k, m, merged };
        },
        (x) => x.wrong.length === 3,
      );
      const { branch, k, m, merged } = made;
      const item = shell(lines(made.commands), made.right, {
        explanation: `main..${branch} lists the commits ${branch} can reach and main cannot, which is what its pull request shows: the ${k} made on ${branch}${
          merged ? ", and the merge commit that brought main in, but not main's own" : ""
        }${m && !merged ? `. main's ${m} later commit${m === 1 ? "" : "s"} are not on ${branch}` : ""}.`,
        hints: [`Which commits can ${branch} reach that main cannot?`],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  quick({
    id: "py.git.pr-files",
    concept: "py.git-pull-requests",
    slot: "pr-open",
    seconds: 60,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const [branch] = r.shuffle(BRANCHES);
          const files = r.shuffle(FILES);
          const ours = files.slice(0, r.int(1, 2));
          const theirs = files.slice(ours.length, ours.length + r.int(1, 2));
          const dots = r.pick(["...", ".."]);
          const commands = [
            ...START,
            `git switch -q -c ${branch}`,
            ...commits(ours, "Branch"),
            "git switch -q main",
            ...commits(theirs, "Main"),
            `git diff --name-only main${dots}${branch}`,
          ];
          const sorted = (fs: string[]) => [...fs].sort().join("\n");
          const right = dots === "..." ? sorted(ours) : sorted([...ours, ...theirs]);
          const wrong = others(right, [
            sorted(ours),
            sorted([...ours, ...theirs]),
            sorted(theirs),
            sorted(["a.txt", ...ours]),
            sorted(["a.txt", ...ours, ...theirs]),
          ]);
          return { commands, right, wrong, branch, dots, theirs };
        },
        (x) => x.wrong.length === 3,
      );
      const { branch, dots, theirs } = made;
      const item = shell(lines(made.commands), made.right, {
        explanation:
          dots === "..."
            ? `Three dots compare ${branch} with the merge base, the first commit, so only the files ${branch} changed are listed, as its pull request shows them. main's ${theirs.join(" and ")} are left out.`
            : `Two dots compare the two branches' newest commits, so main's ${theirs.join(" and ")} count too: ${branch} lacks ${theirs.length === 1 ? "it" : "them"}. A pull request uses three dots, which would leave ${theirs.length === 1 ? "it" : "them"} out.`,
        hints: ["Two dots or three?", "Which commit is each branch compared with?"],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  short({
    id: "py.git.pr-behind",
    concept: "py.git-pull-requests",
    slot: "pr-update",
    seconds: 70,
    make(rng) {
      const [branch] = rng.shuffle(BRANCHES);
      const files = rng.shuffle(FILES);
      const k = rng.int(1, 2);
      const before = rng.int(1, 2);
      const update = rng.pick([true, false]);
      const after = rng.int(0, 2);
      const commands = [
        ...START,
        `git switch -q -c ${branch}`,
        ...commits(files.slice(0, k), "Branch"),
        "git switch -q main",
        ...commits(files.slice(k, k + before), "Main"),
        ...(update ? [`git switch -q ${branch}`, 'git merge -q -m "Update from main" main', "git switch -q main"] : []),
        ...commits(files.slice(k + before, k + before + after), "Later"),
        `git rev-list --count ${branch}..main`,
      ];
      const n = update ? after : before + after;
      return number("What does this session print?", n, {
        code: lines(commands),
        lang: "shell",
        run: "stdout",
        explanation: update
          ? `Merging main into ${branch} brought main's first ${before} commit${before === 1 ? "" : "s"} into it, so only the ${after} made on main afterwards are missing from ${branch}: ${n}.`
          : `${branch}..main lists the commits main can reach and ${branch} cannot: the ${before + after} made on main after ${branch} split off.`,
        hints: [`Which of main's commits can ${branch} reach?`, "Did a merge bring main into the branch?"],
      });
    },
  }),
];

export const generators = generated(templates);
