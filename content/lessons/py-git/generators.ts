import "server-only";
import { number, quick, shell, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { runGitSession } from "@/lib/viz/git";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const FILES = ["a.txt", "b.txt", "notes.md", "plan.md", "main.py", "data.csv", "test_main.py"];
const WORDS = ["red", "tea", "milk", "kiwi", "plum", "fig"];

/** Distinct wrong answers, none of them the right one, as many as there are up to three. */
const others = (right: string, wrong: string[]) => [...new Set(wrong)].filter((w) => w !== right).slice(0, 3);

function until<T>(rng: Rng, make: (rng: Rng) => T, ok: (t: T) => boolean): T {
  for (;;) {
    const t = make(rng);
    if (ok(t)) return t;
  }
}

type State = "same" | "modified" | "staged" | "both";
const STATES: State[] = ["same", "modified", "staged", "both"];
type Extra = "none" | "untracked" | "added";

/** A repository with two committed files, each then left in a state, and perhaps a new file. */
function session(files: [string, string], states: [State, State], extra: Extra, fresh: string): string[] {
  const edits = files.flatMap((f, i) => {
    switch (states[i]) {
      case "same":
        return [];
      case "modified":
        return [`echo 2 > ${f}`];
      case "staged":
        return [`echo 2 > ${f}`, `git add ${f}`];
      case "both":
        return [`echo 2 > ${f}`, `git add ${f}`, `echo 3 > ${f}`];
    }
  });
  const added =
    extra === "none" ? [] : extra === "untracked" ? [`echo 1 > ${fresh}`] : [`echo 1 > ${fresh}`, `git add ${fresh}`];
  return [
    "git init -q",
    ...files.map((f) => `echo 1 > ${f}`),
    "git add .",
    'git commit -q -m "Start"',
    ...edits,
    ...added,
    "git status --short",
  ];
}

const statusOf = (commands: string[]) => runGitSession(commands).at(-1)!.printed.replace(/\n$/, "");

const templates: Generator[] = [
  // Commits.
  quick({
    id: "py.git.status",
    concept: "py.git-commits",
    slot: "gt-stages",
    seconds: 50,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const [x, y, fresh] = r.shuffle(FILES);
          const files: [string, string] = [x, y];
          const states: [State, State] = [r.pick(STATES), r.pick(STATES)];
          const extra = r.pick(["none", "untracked", "added"] as const);
          const commands = session(files, states, extra, fresh);
          const right = statusOf(commands);
          const flip = (s: State): State =>
            s === "modified" ? "staged" : s === "staged" ? "modified" : s === "both" ? "staged" : "modified";
          const wrong = others(right, [
            statusOf(session(files, [flip(states[0]), states[1]], extra, fresh)),
            statusOf(session(files, [states[0], flip(states[1])], extra, fresh)),
            statusOf(
              session(files, [flip(states[0]), flip(states[1])], extra === "added" ? "untracked" : "added", fresh),
            ),
            statusOf(session(files, states, extra === "none" ? "untracked" : "none", fresh)),
          ]).filter((w) => w !== "");
          return { commands, right, wrong };
        },
        (m) => m.right !== "" && m.wrong.length === 3,
      );
      const item = shell(lines(made.commands), made.right, {
        explanation:
          "Each line's first letter compares the staging area with the last commit, and its second the folder with the staging area. A file never added is ??, listed after the others, and a file that matches everywhere gets no line.",
        hints: ["For each file, was its last edit added?", "Which files differ from the commit at all?"],
      });
      return { ...item, wrong: made.wrong };
    },
  }),
  quick({
    id: "py.git.snapshot",
    concept: "py.git-commits",
    slot: "gt-history",
    seconds: 50,
    make(rng) {
      const [a, b, c] = rng.shuffle(WORDS);
      const file = rng.pick(FILES);
      const addAgain = rng.pick([true, false]);
      const editAfter = rng.pick([true, false]);
      const show = rng.pick(["show", "cat"] as const);
      const commands = [
        "git init -q",
        `echo ${a} > ${file}`,
        `git add ${file}`,
        `echo ${b} > ${file}`,
        ...(addAgain ? [`git add ${file}`] : []),
        'git commit -q -m "Save"',
        ...(editAfter ? [`echo ${c} > ${file}`] : []),
        show === "show" ? `git show HEAD:${file}` : `cat ${file}`,
      ];
      const committed = addAgain ? b : a;
      const folder = editAfter ? c : b;
      const right = show === "show" ? committed : folder;
      const wrong = others(right, [a, b, c, `${a}\n${b}`]);
      const item = shell(lines(commands), right, {
        explanation:
          show === "show"
            ? `git show HEAD:${file} prints the file as the commit holds it, which is what was staged when the commit was made: ${committed}.`
            : `cat prints the file as it is in the folder now, whatever was committed: ${folder}.`,
        hints: [
          "What was in the staging area when git commit ran?",
          "Does the last line read the commit or the folder?",
        ],
      });
      return { ...item, wrong };
    },
  }),
  short({
    id: "py.git.count",
    concept: "py.git-commits",
    slot: "gt-history",
    seconds: 60,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const [x, y, fresh] = r.shuffle(FILES);
          const states: [State, State] = [r.pick(STATES), r.pick(STATES)];
          const extra = r.pick(["none", "untracked", "added"] as const);
          const commands = session([x, y], states, extra, fresh);
          const status = statusOf(commands);
          return { commands, n: status === "" ? 0 : status.split("\n").length };
        },
        (m) => m.n > 0,
      );
      const commands = [...made.commands.slice(0, -1), "git status --short | wc -l"];
      return number("What does this session print?", made.n, {
        code: lines(commands),
        lang: "shell",
        run: "stdout",
        explanation: `git status --short prints one line for each file that differs anywhere, staged or not, and for each file Git does not track: ${made.n} here.`,
        hints: ["Go through the files one at a time: does each differ from the commit, or is it new?"],
      });
    },
  }),

  // Objects.
  quick({
    id: "py.git.same-content",
    concept: "py.git-objects",
    slot: "gt-objects",
    seconds: 45,
    make(rng) {
      const made = until(
        rng,
        (r) => {
          const count = r.int(3, 4);
          const pool = r.shuffle(WORDS).slice(0, r.int(2, 3));
          const names = r.shuffle(FILES).slice(0, count);
          const held = names.map(() => r.pick(pool));
          return { names, held, distinct: new Set(held).size };
        },
        (m) => m.distinct < m.names.length,
      );
      const item = number("What does this session print?", made.distinct, {
        code: lines([
          ...made.names.map((n, i) => `echo ${made.held[i]} > ${n}`),
          `git hash-object ${made.names.join(" ")} | sort | uniq | wc -l`,
        ]),
        lang: "shell",
        run: "stdout",
        explanation: `A blob's id depends only on what a file holds. The ${made.names.length} files hold ${made.distinct} different texts, so there are ${made.distinct} different ids.`,
        hints: ["Does a file's name go into its id?", "How many different texts are there?"],
      });
      const wrong = others(String(made.distinct), [
        String(made.names.length),
        String(made.distinct + 1),
        String(made.distinct - 1),
        "1",
      ]).filter((w) => w !== "0");
      return { ...item, wrong };
    },
  }),
  quick({
    id: "py.git.cat-type",
    concept: "py.git-objects",
    slot: "gt-objects",
    seconds: 45,
    make(rng) {
      const file = rng.pick(FILES);
      const names: Array<[string, string]> = [
        ["HEAD", "commit"],
        ["HEAD^{tree}", "tree"],
        [`HEAD:${file}`, "blob"],
        ["HEAD~1", "commit"],
      ];
      const [first, second] = rng.shuffle(names).slice(0, 2);
      const right = `${first[1]}\n${second[1]}`;
      const wrong = others(right, [
        `${second[1]}\n${first[1]}`,
        ["blob", "tree", "commit"].filter((k) => k !== first[1])[0] + `\n${second[1]}`,
        `${first[1]}\n${["blob", "tree", "commit"].filter((k) => k !== second[1])[0]}`,
        "commit\ncommit",
        "tree\nblob",
      ]);
      const item = shell(
        lines([
          "git init -q",
          `echo x > ${file}`,
          `git add ${file}`,
          'git commit -q -m "One"',
          `echo y >> ${file}`,
          `git add ${file}`,
          'git commit -q -m "Two"',
          `git cat-file -t ${first[0]}`,
          `git cat-file -t ${second[0]}`,
        ]),
        right,
        {
          explanation:
            "HEAD names the commit you are on and HEAD~1 the one before it, both commits. HEAD^{tree} is the tree that HEAD holds, the folder, and HEAD: followed by a file name is that file's blob.",
          hints: ["Which names are commits?", "A folder is a tree, and a file's content a blob."],
        },
      );
      return { ...item, wrong };
    },
  }),
  short({
    id: "py.git.tree-size",
    concept: "py.git-objects",
    slot: "gt-commit-ids",
    seconds: 55,
    make(rng) {
      const names = rng.shuffle(FILES);
      const first = rng.int(2, 3);
      const added = rng.int(1, 2);
      const changed = names.slice(0, rng.int(1, first));
      const fresh = names.slice(first, first + added);
      const commands = [
        "git init -q",
        ...names.slice(0, first).map((n) => `echo 1 > ${n}`),
        "git add .",
        'git commit -q -m "One"',
        ...changed.map((n) => `echo 2 > ${n}`),
        ...fresh.map((n) => `echo 1 > ${n}`),
        `git add ${[...changed, ...fresh].join(" ")}`,
        'git commit -q -m "Two"',
        "git cat-file -p HEAD^{tree} | wc -l",
      ];
      const n = first + added;
      return number("What does this session print?", n, {
        code: lines(commands),
        lang: "shell",
        run: "stdout",
        explanation: `A commit is a snapshot of every tracked file, not only the changed ones, so its tree lists all ${n}: the ${first} from the first commit and the ${added} new.`,
        hints: ["Does the second commit's tree list only the files it changed?"],
      });
    },
  }),
];

export const generators = generated(templates);
