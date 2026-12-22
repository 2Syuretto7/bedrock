/**
 * Four ways to change a branch's history, a command at a time, for the
 * lesson on rewriting history. What each command leaves was recorded from
 * real Git, with the tests' author and clock, so the ids are the ones Git
 * makes; tests/unit/viz-ops.test.ts runs every session again and compares.
 */

/** What a repository holds after a command: ids are Git's, cut to seven characters. */
export type Kept = {
  on: string;
  branches: Record<string, string>;
  /** Every commit in the store: id, message, and the ids of its parents. Oldest made first. */
  commits: [id: string, message: string, parents: string][];
  staged: string;
  files: string;
};

type Story = { setup: string[]; before: string; steps: { command: string; says: string }[]; kept: Kept[] };

const save = (file: string, message: string) => `echo 1 > ${file}; git add ${file}; git commit -q -m "${message}"`;

export const REWRITES = {
  rebase: {
    setup: [
      "git init -q",
      save("app.py", "Start"),
      "git switch -q -c feature",
      save("load.py", "Load data"),
      save("train.py", "Train"),
      "git switch -q main",
      save("ci.yml", "Add CI"),
      "git switch -q feature",
    ],
    before: "feature has two commits that main lacks, and main has one that feature lacks.",
    steps: [
      {
        command: "git rebase -q main",
        says: "Load data and Train are copied, oldest first, on top of Add CI. Each copy has a new parent, so a new id. The two old commits are still in the store, and no branch reaches them.",
      },
      {
        command: "git switch -q main && git merge -q feature",
        says: "main had nothing that feature lacks, so the merge only moves main's name forward. The history is one straight line.",
      },
    ],
    kept: [
      {
        on: "feature",
        branches: { feature: "a548df1", main: "a672316" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
          ["a672316", "Add CI", "23b48e5"],
        ],
        staged: "",
        files: "app.py load.py train.py",
      },
      {
        on: "feature",
        branches: { feature: "c26cff9", main: "a672316" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
          ["a672316", "Add CI", "23b48e5"],
          ["a591e03", "Load data", "a672316"],
          ["c26cff9", "Train", "a591e03"],
        ],
        staged: "",
        files: "app.py ci.yml load.py train.py",
      },
      {
        on: "main",
        branches: { feature: "c26cff9", main: "c26cff9" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
          ["a672316", "Add CI", "23b48e5"],
          ["a591e03", "Load data", "a672316"],
          ["c26cff9", "Train", "a591e03"],
        ],
        staged: "",
        files: "app.py ci.yml load.py train.py",
      },
    ],
  },
  fixup: {
    setup: [
      "git init -q",
      save("app.py", "Start"),
      "git switch -q -c feature",
      save("load.py", "Load data"),
      save("train.py", "Train"),
    ],
    before: "There is a mistake in load.py, and it went in two commits ago.",
    steps: [
      {
        command: "echo 2 > load.py && git commit -q -a --fixup HEAD~1",
        says: "The correction is a commit of its own for now, named after the commit it corrects.",
      },
      {
        command: "git rebase -q --autosquash main",
        says: "The correction is folded into Load data, which is a new commit. Train's parent is new, so Train is new as well, though its own change is the same. Three old commits are left behind.",
      },
    ],
    kept: [
      {
        on: "feature",
        branches: { feature: "a548df1", main: "23b48e5" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
        ],
        staged: "",
        files: "app.py load.py train.py",
      },
      {
        on: "feature",
        branches: { feature: "f85a492", main: "23b48e5" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
          ["f85a492", "fixup! Load data", "a548df1"],
        ],
        staged: "",
        files: "app.py load.py train.py",
      },
      {
        on: "feature",
        branches: { feature: "a14125d", main: "23b48e5" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
          ["f85a492", "fixup! Load data", "a548df1"],
          ["d43e631", "Load data", "23b48e5"],
          ["a14125d", "Train", "d43e631"],
        ],
        staged: "",
        files: "app.py load.py train.py",
      },
    ],
  },
  reset: {
    setup: [
      "git init -q",
      save("app.py", "Start"),
      "git switch -q -c feature",
      save("load.py", "Load data"),
      save("train.py", "Train"),
    ],
    before: "feature has two commits of its own.",
    steps: [
      {
        command: "git reset -q --soft HEAD~2",
        says: "Only the branch's name moves, two commits back. Both changes are still staged, and both files are still in the folder.",
      },
      {
        command: 'git commit -q -m "Load data and train"',
        says: "What was staged becomes one commit in place of two. No old commit was changed: the branch reaches a new one.",
      },
      {
        command: "git reset -q --hard HEAD~1",
        says: "The name moves back again, and this time the files go with it. The folder holds what Start has. The commits are in the store all the same.",
      },
    ],
    kept: [
      {
        on: "feature",
        branches: { feature: "a548df1", main: "23b48e5" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
        ],
        staged: "",
        files: "app.py load.py train.py",
      },
      {
        on: "feature",
        branches: { feature: "23b48e5", main: "23b48e5" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
        ],
        staged: "load.py train.py",
        files: "app.py load.py train.py",
      },
      {
        on: "feature",
        branches: { feature: "fa89030", main: "23b48e5" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
          ["fa89030", "Load data and train", "23b48e5"],
        ],
        staged: "",
        files: "app.py load.py train.py",
      },
      {
        on: "feature",
        branches: { feature: "23b48e5", main: "23b48e5" },
        commits: [
          ["23b48e5", "Start", ""],
          ["b9132b9", "Load data", "23b48e5"],
          ["a548df1", "Train", "b9132b9"],
          ["fa89030", "Load data and train", "23b48e5"],
        ],
        staged: "",
        files: "app.py",
      },
    ],
  },
  revert: {
    setup: ["git init -q", save("app.py", "Start"), save("bad.py", "Bad idea"), save("log.py", "Log runs")],
    before: "Bad idea is on main, with another commit after it.",
    steps: [
      {
        command: "git revert --no-edit HEAD~1",
        says: "A new commit takes out what Bad idea put in, so bad.py is gone from the folder. Every old commit is where it was, with the id it had, and the branch still reaches them all.",
      },
      {
        command: "git revert --no-edit HEAD",
        says: "A revert is a commit like any other, so it can be reverted too. bad.py is back, and the history says all that happened.",
      },
    ],
    kept: [
      {
        on: "main",
        branches: { main: "e970c18" },
        commits: [
          ["23b48e5", "Start", ""],
          ["f548903", "Bad idea", "23b48e5"],
          ["e970c18", "Log runs", "f548903"],
        ],
        staged: "",
        files: "app.py bad.py log.py",
      },
      {
        on: "main",
        branches: { main: "65fb58e" },
        commits: [
          ["23b48e5", "Start", ""],
          ["f548903", "Bad idea", "23b48e5"],
          ["e970c18", "Log runs", "f548903"],
          ["65fb58e", 'Revert "Bad idea"', "e970c18"],
        ],
        staged: "",
        files: "app.py log.py",
      },
      {
        on: "main",
        branches: { main: "c2eebfa" },
        commits: [
          ["23b48e5", "Start", ""],
          ["f548903", "Bad idea", "23b48e5"],
          ["e970c18", "Log runs", "f548903"],
          ["65fb58e", 'Revert "Bad idea"', "e970c18"],
          ["c2eebfa", 'Reapply "Bad idea"', "65fb58e"],
        ],
        staged: "",
        files: "app.py bad.py log.py",
      },
    ],
  },
} satisfies Record<string, Story>;

export type RewriteName = keyof typeof REWRITES;
export const REWRITE_NAMES = Object.keys(REWRITES) as RewriteName[];

/** The ids of every commit some branch reaches. */
export function reached(kept: Kept): Set<string> {
  const parents = new Map(kept.commits.map(([id, , of]) => [id, of ? of.split(" ") : []]));
  const seen = new Set<string>();
  const next = Object.values(kept.branches);
  while (next.length > 0) {
    const id = next.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    next.push(...(parents.get(id) ?? []));
  }
  return seen;
}
