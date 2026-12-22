import { describe, expect, it } from "vitest";
import { capstoneSpec } from "@/content/capstones";
import { isCodePart } from "@/content/capstones/types";
import { opsJob } from "./support/ops";
import { runPython } from "./support/python";
import { runShell } from "./support/shell";

/**
 * The model programs of the Git, CI and containers mini-capstone, against
 * real Git and against the second model of each tool's rules that the bank
 * is checked with (support/ops.py). Its image builder is built beside real
 * Docker in viz-containers.test.ts, with everything else that needs Docker.
 */

const solution = (id: string) => {
  const part = capstoneSpec("software-10")!.parts.find((p) => p.id === id);
  if (!part || !isCodePart(part)) throw new Error(`no program ${id}`);
  return part.solution;
};

/** What a program finds, run beside ops.py: the model's names are in `model`, and `found` is what comes back. */
function beside(id: string, code: string) {
  const { code: ops } = opsJob("", "");
  const [ran] = runPython([
    {
      code: `${ops}
import random
random.seed(10)
model = {}
exec(${JSON.stringify(solution(id))}, model)
found = []
${code}`,
      value: "found",
    },
  ]);
  expect(ran.report.error ?? null, JSON.stringify(ran.report.error)).toBeNull();
  expect(ran.value?.ok, JSON.stringify(ran.value)).toBe(true);
  return ran.value?.ok ? ran.value.json : null;
}

type Act = ["commit", string, Record<string, string>] | ["switch" | "rebase", string] | ["revert" | "reset", number];

/** Things done to a repository, one after another: a commit is told by how many there were before it. */
const ACTS: Act[] = [
  ["commit", "Load data", { load: "rows = 1", notes: "todo" }],
  ["commit", "Train", { train: "lr = 3" }],
  ["commit", "Tidy", { load: "rows = 2" }],
  ["switch", "plots"],
  ["commit", "Plot", { plot: "one" }],
  ["commit", "Save plots", { save: "rows" }],
  ["commit", "fixup! Plot", { plot: "two", axes: "x" }],
  ["commit", "fixup! Tidy", { other: "rows rows" }],
  ["switch", "main"],
  ["commit", "Log loss", { log: "rows" }],
  ["revert", 2],
  ["switch", "plots"],
  ["rebase", "main"],
  ["commit", "Label", { axes: "x and y" }],
];

describe("the capstone's small Git", () => {
  it("has the history, the files and the searches that real Git has after the same acts", () => {
    const git = ACTS.flatMap(([act, what, changes]) =>
      act === "commit"
        ? [
            ...Object.entries(changes).map(([file, text]) => `echo '${text}' > ${file}`),
            "git add -A",
            `git commit -q -m '${what}'`,
            "git rev-parse HEAD >> ../made",
          ]
        : act === "switch"
          ? [`git switch -q ${what} 2> /dev/null || git switch -q -c ${what}`]
          : act === "rebase"
            ? [`GIT_SEQUENCE_EDITOR=true git rebase -q -i --autosquash ${what}`]
            : [
                `git ${act === "revert" ? "revert --no-edit" : "reset -q --hard"} $(sed -n ${Number(what) + 1}p ../made) > /dev/null`,
              ],
    );
    const { stdout, stderr } = runShell(
      [
        "mkdir repo && cd repo && git init -q -b main",
        ...git,
        "git log --format=%s",
        "echo ==",
        'for f in *; do echo "$f: $(cat $f)"; done',
        "echo ==",
        "git log -S rows --format=%s",
        "echo ==",
        "git fsck --lost-found --no-reflogs 2> /dev/null | wc -l | sed 's/ //g;s/[1-9][0-9]*/some/'",
      ].join("\n"),
    );
    expect(stderr).toBe("");
    const said = (list: unknown) => `${(list as string[]).join("\n")}\n`;
    const [log, files, search, lost] = beside(
      "history",
      `
import json
repo = model["Repo"]()
made = []
for act, what, *changes in json.loads(${JSON.stringify(JSON.stringify(ACTS))}):
    if act == "commit":
        made.append(repo.commit(what, changes[0]))
    else:
        getattr(repo, act)(made[what] if isinstance(what, int) else what)
say = lambda ids: [repo.commits[id]["message"] for id in ids]
found = [
    say(repo.log()),
    [f"{name}: {text}" for name, text in sorted(repo.files().items())],
    say(repo.search("rows")),
    ["some" if repo.lost() else "0"],
]
`,
    ) as string[][];
    expect(stdout).toBe([log, files, search, lost].map(said).join("==\n"));
  });

  it("finds the first bad commit where git bisect run finds it", () => {
    const culprits = [1, 4, 7, 9];
    const { stdout } = runShell(
      culprits
        .map(
          (culprit) => `mkdir r${culprit} && cd r${culprit} && git init -q -b main
for n in 0 1 2 3 4 5 6 7 8 9; do echo $n > n; git add n; git commit -q -m "Step $n"; done
git bisect start HEAD HEAD~9 > /dev/null
git bisect run sh -c 'test $(cat n) -lt ${culprit}' > /dev/null
git log -1 --format=%s refs/bisect/bad
cd ..`,
        )
        .join("\n"),
    );
    const mine = beside(
      "history",
      `
for culprit in ${JSON.stringify(culprits)}:
    repo = model["Repo"]()
    ids = [repo.commit(f"Step {n}", {"n": str(n)}) for n in range(10)]
    found.append(repo.commits[repo.first_bad(ids[0], lambda files: int(files["n"]) >= culprit)]["message"])
`,
    ) as string[];
    expect(stdout.trim().split("\n")).toEqual(mine);
  });
});

describe("the capstone's other tools", () => {
  it("have the merge queue, code owners, matrices, results, times and caches of the documented rules", () => {
    const queues = beside(
      "gate",
      `
for _ in range(400):
    waiting = list("ABCDE")[: random.randint(0, 5)]
    bad, pair = {c for c in waiting if random.random() < 0.3}, set(random.sample("ABCDE", 2))
    fails = lambda on: bool(set(on) & bad) or pair <= set(on)
    merged, removed, runs = model["merge_queue"](waiting, lambda on: not fails(on))
    _, out, count = queue(waiting, fails, 10)
    if (removed, runs) != (out, count) or merged != [w for w in waiting if w not in out]:
        found.append([waiting, merged, removed, runs])
`,
    );
    expect(queues).toEqual([]);
    const pipelines = beside(
      "pipeline",
      `
import yaml
for _ in range(400):
    jobs, spec = {}, {}
    for name in "abcdef"[: random.randint(1, 6)]:
        job, there = {"minutes": random.randint(1, 6)}, {"runs-on": "ubuntu-latest"}
        needs = random.sample(list(jobs), random.randint(0, min(2, len(jobs))))
        if needs:
            job["needs"] = there["needs"] = needs
        condition = random.choice([None, None, "always()", "failure()"])
        if condition:
            job["if"] = there["if"] = condition
        if random.random() < 0.3:
            matrix = {"p": list(range(random.randint(1, 3))), "q": [1, 2]}
            matrix |= random.choice([{}, {"exclude": [{"p": 0, "q": 1}]}])
            job["matrix"], there["strategy"] = matrix, {"matrix": matrix}
            if model["expand"](matrix) != expand(matrix):
                found.append(["matrix", matrix])
        jobs[name], spec[name] = job, there
    broken = {name for name in jobs if random.random() < 0.25}
    text = yaml.safe_dump({"on": "push", "jobs": spec}, sort_keys=False)
    ends = results(text, broken)
    if model["run"](jobs, broken, "main") != {name: ends[name] for name in jobs}:
        found.append(["results", text, sorted(broken)])
    machines = random.randint(1, 4)
    time = max(finish(text, {name: job["minutes"] for name, job in jobs.items()}, machines).values())
    if model["minutes"](jobs, {name: "success" for name in jobs}, machines) != time:
        found.append(["minutes", text, machines])
    some = lambda: f"k-{random.choice('ab')}{random.randint(0, 3)}"
    saves = [(some(), random.choice(["main", "x", "y"])) for _ in range(5)]
    look = (some(), random.sample(["k-a", "k-b", "k-"], 2), "x")
    if model["restored"](saves, *look) != restored(saves, *look)[0]:
        found.append(["restored", saves, look])
`,
    );
    expect(pipelines).toEqual([]);
  }, 30_000);

  it("find the set of versions that trying them all finds first, by pip's own comparison", () => {
    const wrong = beside(
      "lock",
      `
names = ["aa", "bb", "cc", "dd"]
some = lambda: random.choice(["", ">=1.9", "<2", ">=2", "<1.10", ">=1.9,<2.1", "!=2.0", "==1.9"])
for _ in range(250):
    index_of = {}
    for name in names:
        others = [n for n in names if n != name]
        index_of[name] = {
            v: {"needs": {n: some() for n in random.sample(others, random.choice([0, 1, 1, 2]))}, "hash": ""}
            for v in random.sample(["1.0", "1.9", "1.10", "2.0", "2.1"], random.randint(1, 4))
        }
    wanted = {name: some() for name in random.sample(names, random.randint(1, 3))}
    try:
        mine = {name: entry["version"] for name, entry in model["lock"](wanted, index_of).items()}
    except ValueError:
        mine = None
    sets = resolutions({n: {v: e["needs"] for v, e in vs.items()} for n, vs in index_of.items()}, wanted)
    if mine != (sets[0] if sets else None):
        found.append([index_of, wanted, mine])
`,
    );
    expect(wrong).toEqual([]);
  }, 30_000);
});
