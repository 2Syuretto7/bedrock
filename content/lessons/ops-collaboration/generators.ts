import "server-only";
import { number, quick, retry, shell, short, word } from "@/content/make";
import { empty, lines, listed, MESSAGES, others, wrongOnes } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

type Rng = Parameters<Generator["make"]>[0];

const newestFirst = (messages: string[]) => [...messages].reverse().join("\n");
const PEOPLE = ["Ravi", "Mina", "Omar", "Lata", "Dev", "Priya"];
const CHECKS = ["lint", "types", "unit", "build", "docs", "e2e"];
const TEAMS = ["core", "platform", "data", "research", "writers", "security"];
const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

/** A merge queue in which some changes are broken: when each leaves it, and the runs it takes. */
const queued = (waiting: string[], broken: string[], minutes: number) => {
  const left: Record<string, number> = {};
  let line = waiting;
  let time = 0;
  let runs = 0;
  while (line.length > 0) {
    time += minutes;
    runs += line.length;
    const stop = line.findIndex((c) => broken.includes(c));
    const end = stop === -1 ? line.length : stop + 1;
    for (const c of line.slice(0, end)) left[c] = time;
    line = line.slice(end);
  }
  return { left, runs, time };
};

type Folder = { pattern: string; at: (name: string) => string };
const FOLDERS: Folder[] = [
  { pattern: "/infra/", at: (name) => `infra/${name}` },
  { pattern: "/models/", at: (name) => `models/${name}` },
  { pattern: "/data/", at: (name) => `data/${name}` },
];
const ENDINGS = ["md", "sql", "yml"];

/** A CODEOWNERS file whose patterns overlap, and a path that several of them match, with who owns it. */
const ownedFile = (rng: Rng) => {
  const teams = rng.shuffle(TEAMS);
  const [one, two] = rng.shuffle(FOLDERS);
  const [ending, other] = rng.shuffle(ENDINGS);
  const rules = [
    { pattern: `*.${ending}`, team: teams[1], takes: (p: string) => p.endsWith(`.${ending}`) },
    { pattern: one.pattern, team: teams[2], takes: (p: string) => p.startsWith(one.pattern.slice(1)) },
    { pattern: two.pattern, team: teams[3], takes: (p: string) => p.startsWith(two.pattern.slice(1)) },
  ];
  const file = [{ pattern: "*", team: teams[0], takes: () => true }, ...rng.shuffle(rules)];
  const text = lines(file.map((r) => `${r.pattern.padEnd(12)} @lab/${r.team}`));
  const owner = (path: string) => file.findLast((r) => r.takes(path))!.team;
  const paths = [
    one.at(`notes.${ending}`),
    two.at(`notes.${ending}`),
    one.at(`main.${other}`),
    two.at("run.py"),
    `start.${ending}`,
    "train.py",
  ];
  return { text, file, owner, paths, ending };
};

const templates: Generator[] = [
  // Branches.
  quick({
    id: "ops.branching.ahead-behind",
    concept: "ops.branching",
    slot: "br-short",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES);
        const shared = ["Start", ...messages.splice(0, rng.int(0, 2))];
        const mine = messages.splice(0, rng.int(1, 4));
        const theirs = messages.splice(0, rng.int(1, 4));
        if (mine.length === theirs.length) return null;
        const right = `${mine.length}\n${theirs.length}`;
        const wrong = wrongOnes(right, [
          `${theirs.length}\n${mine.length}`,
          `${mine.length + shared.length}\n${theirs.length + shared.length}`,
          `${mine.length}\n${theirs.length + shared.length}`,
          `${mine.length + shared.length}\n${theirs.length}`,
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            ...shared.map(empty),
            "git switch -q -c feature",
            ...mine.map(empty),
            "git switch -q main",
            ...theirs.map(empty),
            "git rev-list --count main..feature",
            "git rev-list --count feature..main",
          ]),
          right,
          {
            explanation: `main..feature counts the commits feature has and main lacks: ${mine.length}. feature..main counts the other way: main has gained ${theirs.length} since the branch began, so the branch is ${theirs.length} behind.`,
            hints: ["a..b means what b has and a lacks.", "Commits from before the branch are in both."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "ops.branching.landed-log",
    concept: "ops.branching",
    slot: "br-short",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES);
        const mine = messages.splice(0, rng.int(2, 3));
        const theirs = messages.splice(0, 1);
        const how = rng.pick(["squash", "rebase"] as const);
        const pr = rng.int(3, 98);
        const title = `Land #${pr}`;
        const squashed = newestFirst(["Start", ...theirs, title]);
        const rebased = newestFirst(["Start", ...theirs, ...mine]);
        const right = how === "squash" ? squashed : rebased;
        const wrong = wrongOnes(right, [
          how === "squash" ? rebased : squashed,
          newestFirst(["Start", ...theirs, ...mine, title]),
          newestFirst(["Start", ...mine, ...theirs]),
          newestFirst(["Start", ...theirs]),
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            empty("Start"),
            "git switch -q -c feature",
            ...mine.flatMap((m, i) => [`echo ${i} > f${i}`, `git add f${i}`, `git commit -q -m "${m}"`]),
            "git switch -q main",
            ...theirs.map(empty),
            ...(how === "squash"
              ? ["git merge -q --squash feature > /dev/null 2>&1", `git commit -q -m "${title}"`]
              : ["git switch -q feature", "git rebase -q main", "git switch -q main", "git merge -q feature"]),
            "git log --format=%s",
          ]),
          right,
          {
            explanation:
              how === "squash"
                ? `A squash puts everything the branch did into one new commit, ${title}, on top of main. ${listed(mine)} stay on the branch only.`
                : `The branch's ${mine.length} commits are copied on top of ${theirs[0]}, and main then moves forward to the last copy. No commit is made to join the two.`,
            hints: [
              "What does main gain: one commit, or a copy of each?",
              "Which commit was on main last before this?",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.branching.after-landing",
    concept: "ops.branching",
    slot: "br-short",
    seconds: 110,
    make(rng) {
      const mine = rng.int(2, 4);
      const theirs = rng.int(1, 3);
      const how = rng.pick(["squash", "merge", "rebase"] as const);
      const before = 1 + theirs;
      const onMain = before + (how === "squash" ? 1 : how === "merge" ? mine + 1 : mine);
      const missing = how === "merge" ? 0 : mine;
      return shell(
        lines([
          "git init -q",
          empty("Start"),
          "git switch -q -c feature",
          `for i in $(seq ${mine}); do`,
          "  echo $i > step.txt",
          "  git add step.txt",
          '  git commit -q -m "Step $i"',
          "done",
          "git switch -q main",
          ...Array.from({ length: theirs }, (_, i) => empty(`Other ${i + 1}`)),
          ...(how === "squash"
            ? ["git merge -q --squash feature > /dev/null 2>&1", 'git commit -q -m "Land it"']
            : how === "merge"
              ? ['git merge -q -m "Land it" feature']
              : ["git switch -q -c copies feature", "git rebase -q main", "git switch -q main", "git merge -q copies"]),
          "git rev-list --count main",
          "git rev-list --count main..feature",
        ]),
        `${onMain}\n${missing}`,
        {
          explanation: `main had ${before} commits. ${
            how === "squash"
              ? `The squash adds 1: ${onMain}. None of the branch's own ${mine} is in it, so main still lacks ${mine}, though it has all their changes.`
              : how === "merge"
                ? `The merge brings in the branch's ${mine} and the commit that joins them: ${onMain}. main now reaches all of the branch, so it lacks 0.`
                : `The rebase brings in ${mine} copies: ${onMain}. The branch's own ${mine} have other ids, so main still lacks them.`
          }`,
          hints: [
            "How many commits are on main before the branch lands?",
            "main..feature compares commits by their ids, and not by what they change.",
          ],
        },
      );
    },
  }),

  // Protected branches.
  quick({
    id: "ops.branch-protection.approvals-left",
    concept: "ops.branch-protection",
    slot: "bp-rules",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const people = rng.shuffle(PEOPLE).slice(0, 4);
        const dismiss = rng.pick([true, true, false]);
        const needed = rng.int(2, 3);
        const events: string[] = [];
        const first = rng.int(1, 2);
        for (let i = 0; i < first; i++) events.push(`${people[i]} approves`);
        events.push("Asha pushes a commit");
        const later = rng.shuffle([people[0], people[2], people[3]]).slice(0, rng.int(0, 2));
        for (const p of later) events.push(`${p} approves`);
        const counts = new Set(dismiss ? later : [...people.slice(0, first), ...later]).size;
        const right = Math.max(0, needed - counts);
        const every = first + later.length;
        const wrong = others(right, [
          Math.max(0, needed - every),
          Math.max(0, needed - (dismiss ? first : later.length)),
          needed,
          right + 1,
          right - 1,
          right + 2,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `Asha has opened a pull request, and this has happened since. The branch asks for ${needed} approvals${dismiss ? ", and a new commit takes back those given before it" : ", and a new commit does not take any back"}. How many more does it need?`,
            right,
            {
              code: lines(events),
              lang: "text",
              run: { ops: `max(0, ${needed} - len(reviews(shown, dismiss=${dismiss ? "True" : "False"})[0]))` },
              explanation: `${dismiss ? "Only what came after the push counts" : "Approvals from before the push still count"}, and one person counts once: ${counts} of ${needed}. ${right === 0 ? "No more are needed." : `So ${right} more.`}`,
              hints: ["Which approvals does the push leave standing?", "Does the same person count twice?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.branch-protection.waiting-for",
    concept: "ops.branch-protection",
    slot: "bp-rules",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const checks = rng.shuffle(CHECKS).slice(0, 5);
        const required = checks.slice(0, 3);
        const [blocking] = required;
        const [old, fresh] = rng.shuffle(["a41c", "7be2", "e09d", "35fa", "c8d1", "9f60"]);
        const how = rng.pick(["failed", "missing"] as const);
        const log = [
          ...rng.shuffle(checks.slice(0, 4)).map((c) => `${old} ${c.padEnd(6)} passed`),
          ...rng
            .shuffle(checks.filter((c) => c !== blocking || how === "failed"))
            .map((c) => `${fresh} ${c.padEnd(6)} ${c === blocking || c === checks[4] ? "failed" : "passed"}`),
        ];
        const right = blocking;
        const wrong = wrongOnes(right, [checks[4], ...required.slice(1), checks[3]]);
        if (wrong.length < 3) return null;
        return {
          ...word(
            `These results came in for a pull request, oldest first: commit \`${old}\`, and then \`${fresh}\`, which was pushed last. The rules require ${required
              .slice()
              .sort()
              .map((c) => `\`${c}\``)
              .join(", ")}. Which check keeps it from landing?`,
            right,
            {
              code: lines(log),
              lang: "text",
              run: { ops: `unmet(shown, ${JSON.stringify(required)})[0]` },
              explanation: `Only results for ${fresh} count. There ${right} ${how === "failed" ? "failed" : "has not reported, and its pass on the older commit is no use"}. ${checks[4]} failed as well, and no rule asks for it.`,
              hints: ["Which commit's results count?", "Is every check that failed a required one?"],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.branch-protection.first-moment",
    concept: "ops.branch-protection",
    slot: "bp-rules",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const [r1, r2, r3] = rng.shuffle(PEOPLE);
        const early = rng.shuffle([`${r1} approves`, "the check passes"]).slice(0, rng.int(1, 2));
        const late = rng.shuffle([`${r2} approves`, `${rng.pick([r1, r3])} approves`, "the check passes"]);
        const extra = rng.pick([`${r3} asks a question`, `${r2} approves again`]);
        const events = [...early, "Asha pushes a commit", ...late];
        events.splice(events.length - rng.int(0, 1), 0, extra);
        let approvals = new Set<string>();
        let passed = false;
        let at = 0;
        events.forEach((e, i) => {
          if (e.includes("pushes")) {
            approvals = new Set();
            passed = false;
          } else if (e.includes("check")) passed = true;
          else if (e.includes("approves")) approvals.add(e.split(" ")[0]);
          if (at === 0 && passed && approvals.size >= 2) at = i + 1;
        });
        if (at === 0) return null;
        return number(
          "Asha has opened a pull request. The branch asks for 2 approvals, takes them back when a commit is pushed, and wants the check to pass on the newest commit. After which numbered event can the pull request first be merged?",
          at,
          {
            code: lines(events.map((e, i) => `${i + 1} ${e}`)),
            lang: "text",
            run: {
              ops: `next(n for n, _ in enumerate(shown.splitlines(), 1) for past in [[l.split(" ", 1)[1] for l in shown.splitlines()[:n]]] for since in [past[max([i for i, e in enumerate(past) if "pushes" in e], default=-1) + 1:]] if "the check passes" in since and len({e.split()[0] for e in since if " approves" in e}) >= 2)`,
            },
            explanation: `The push undoes all that came before it. After it, two people must approve and the check must pass, in any order, and event ${at} brings the last of the three.`,
            hints: [
              "Cross out what the push undoes.",
              "Two approvals from the same person are one.",
              "Go down the rest until all three are there.",
            ],
          },
        );
      });
    },
  }),

  // Code owners.
  quick({
    id: "ops.code-owners.whose",
    concept: "ops.code-owners",
    slot: "co-owners",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const { text, file, owner, paths } = ownedFile(rng);
        const path = rng.pick(paths.slice(0, 4));
        const right = owner(path);
        const matching = file.filter((r) => r.takes(path));
        if (matching.length < 2) return null;
        const wrong = wrongOnes(
          right,
          file.map((r) => r.team),
        ).map((t) => `@lab/${t}`);
        if (wrong.length < 3) return null;
        return {
          ...word(`Whose approval does a change to \`${path}\` need?`, `@lab/${right}`, {
            code: text,
            lang: "text",
            run: { ops: `owners(shown, ${JSON.stringify(path)})[0]` },
            accept: [right, `lab/${right}`],
            explanation: `${listed(matching.map((r) => r.pattern))} ${matching.length === 2 ? "both" : "all"} match. ${matching.at(-1)!.pattern} is the last of them, so its owner alone decides.`,
            hints: ["Which of the four patterns match the path?", "Of those, which stands last?"],
          }),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.code-owners.how-many-files",
    concept: "ops.code-owners",
    slot: "co-owners",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const { text, file, owner, paths } = ownedFile(rng);
        const changed = rng.shuffle(paths).slice(0, 5);
        const rule = rng.pick(file.slice(1));
        const right = changed.filter((p) => owner(p) === rule.team).length;
        const matched = changed.filter((p) => rule.takes(p)).length;
        if (matched === right) return null;
        const wrong = others(right, [matched, right + 1, right - 1, right + 2, 5]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `A pull request changes ${listed(changed.map((p) => `\`${p}\``))}. How many of the five files does @lab/${rule.team} own?`,
            right,
            {
              code: text,
              lang: "text",
              run: { ops: `sum("@lab/${rule.team}" in owners(shown, p) for p in ${JSON.stringify(changed)})` },
              explanation: `${rule.pattern} matches ${matched} of them, and a later line takes away the rest: ${right} ${right === 1 ? "is" : "are"} left. The owners are ${changed.map((p) => `${p}: ${owner(p)}`).join("; ")}.`,
              hints: [
                "Take the files one by one, and find the last line that matches each.",
                "A line that matches does not count if a later one matches too.",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.code-owners.teams-needed",
    concept: "ops.code-owners",
    slot: "co-owners",
    seconds: 110,
    make(rng) {
      return retry(() => {
        const { text, owner, paths, ending } = ownedFile(rng);
        const changed = rng.shuffle(paths).slice(0, rng.int(3, 4));
        const teams = [...new Set(changed.map(owner))];
        if (teams.length === changed.length) return null;
        return number(
          `A pull request changes ${listed(changed.map((p) => `\`${p}\``))}, and every file needs an approval from its owner. How many teams have to approve? Nobody is in two of them.`,
          teams.length,
          {
            code: text,
            lang: "text",
            run: { ops: `len({tuple(owners(shown, p)) for p in ${JSON.stringify(changed)}})` },
            explanation: `The last line that matches gives ${listed(changed.map((p) => `${p} to ${owner(p)}`))}. That is ${teams.length} ${teams.length === 1 ? "team" : "different teams"}.`,
            hints: [
              "Find the owner of each file, from the bottom of the list upwards.",
              `Does *.${ending} stand above or below the folders?`,
              "One approval does for all of a team's files.",
            ],
          },
        );
      });
    },
  }),

  // Merge queues.
  quick({
    id: "ops.merge-queues.when-landed",
    concept: "ops.merge-queues",
    slot: "mq-queue",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const n = rng.int(4, 7);
        const names = LETTERS.slice(0, n);
        const minutes = rng.int(5, 30);
        const bad = names[rng.int(0, n - 2)];
        const who = names[rng.int(0, n - 1)];
        if (who === bad) return null;
        const { left } = queued(names, [bad], minutes);
        const right = left[who];
        const wrong = others(right, [
          right === minutes ? 2 * minutes : minutes,
          (names.indexOf(who) + 1) * minutes,
          n * minutes,
          3 * minutes,
          (n - 1) * minutes,
        ]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `${listed(names)} go into an empty merge queue together, in that order. The checks take ${minutes} minutes, and there are machines enough. ${bad} is broken, and the rest are fine. After how many minutes does ${who} land?`,
            right,
            {
              check: `${right === minutes ? 1 : 2} * ${minutes}`,
              explanation:
                right === minutes
                  ? `All are tested at the same time. ${who} is ahead of ${bad}, so its checks have nothing broken in them, and it lands after the first round.`
                  : `${who} is behind ${bad}, so its first checks had ${bad} in them. ${bad} is taken out, and ${who} is tested again without it: two rounds of ${minutes} minutes.`,
              hints: [
                "Which changes are in the first run of each one's checks?",
                `Is ${who} ahead of ${bad}, or behind it?`,
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.merge-queues.time-saved",
    concept: "ops.merge-queues",
    slot: "mq-queue",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const n = rng.int(3, 12);
        const minutes = rng.int(5, 30);
        const right = (n - 1) * minutes;
        const wrong = others(right, [n * minutes, minutes, (n - 2) * minutes, (n * minutes) / 2, (n + 1) * minutes]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `${n} approved changes wait, and all are sound. The checks take ${minutes} minutes. One by one, each is brought up to date and tested when the one before it has landed. A merge queue with machines enough tests them all at once. How many minutes sooner is the last one on \`main\`?`,
            right,
            {
              check: `${n} * ${minutes} - ${minutes}`,
              explanation: `One by one it takes ${n} × ${minutes} = ${n * minutes} minutes. In the queue all run side by side and pass: ${minutes}. The difference is ${right}.`,
              hints: [
                "How long does it take one by one?",
                "And when all are tested at the same time, each with those ahead of it?",
              ],
            },
          ),
          wrong,
        };
      });
    },
  }),
  short({
    id: "ops.merge-queues.runs",
    concept: "ops.merge-queues",
    slot: "mq-queue",
    seconds: 120,
    make(rng) {
      const n = rng.int(4, 8);
      const names = LETTERS.slice(0, n);
      const broken = rng.shuffle(names).slice(0, rng.int(1, 2)).sort();
      const { runs } = queued(names, broken, 1);
      const first = names.indexOf(broken[0]);
      const second = broken[1] ? names.indexOf(broken[1]) : -1;
      const rounds = [n, n - first - 1, ...(second >= 0 ? [n - second - 1] : [])].filter((r) => r > 0);
      return number(
        `${listed(names)} go into an empty merge queue together, in that order. ${broken.length === 1 ? `${broken[0]} is` : `${listed(broken)} are`} broken, and the rest are fine. Testing one change, with those ahead of it, is one run. How many runs are there until the queue is empty?`,
        runs,
        {
          check: rounds.join(" + "),
          explanation: `Each round tests all that are waiting: ${rounds.join(" + ")}${rounds.length > 1 ? ` = ${runs}` : ""}. After a round the first broken one is taken out, and only those behind it are tested again.`,
          hints: [
            "How many runs has the first round?",
            "Who is still waiting after the first broken change is taken out?",
            "The ones ahead of it have landed.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
