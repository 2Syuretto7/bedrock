import "server-only";
import { number, quick, retry, shell, short } from "@/content/make";
import { empty, lines, MESSAGES, others, saving, wrongOnes } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

const newestFirst = (messages: string[]) => [...messages].reverse().join("\n");
const FILES = ["load.py", "model.py", "train.py", "eval.py"];

/** The first bad commit of n, and each commit tested, when n is a power of two and commit n is known to be bad. */
const hunted = (n: number, culprit: number) => {
  const tested: number[] = [];
  let [from, to] = [1, n];
  while (from < to) {
    const middle = (from + to - 1) / 2;
    tested.push(middle);
    if (middle >= culprit) to = middle;
    else from = middle + 1;
  }
  return tested;
};

const templates: Generator[] = [
  // The reflog.
  quick({
    id: "ops.git-recovery.where-was-head",
    concept: "ops.git-recovery",
    slot: "rc-reflog",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES);
        const line: string[] = [];
        const moves: string[] = [];
        const script: string[] = [];
        const commit = () => {
          const m = messages.pop()!;
          line.push(m);
          moves.unshift(m);
          script.push(empty(m));
        };
        for (let i = rng.int(3, 4); i > 0; i--) commit();
        const back = rng.int(1, 2);
        line.length -= back;
        moves.unshift(line.at(-1)!);
        script.push(`git reset -q --hard HEAD~${back}`);
        for (let i = rng.int(0, 1); i > 0; i--) commit();
        const k = rng.int(1, 3);
        const right = moves[k];
        const wrong = wrongOnes(right, [line.at(-1 - k) ?? line[0], moves[k + 1], moves[k - 1], moves[0], line[0]]);
        if (wrong.length < 3) return null;
        const item = shell(lines(["git init -q", ...script, `git log -1 --format=%s 'HEAD@{${k}}'`]), right, {
          explanation: `Newest first, HEAD has been on: ${moves.join(", ")}. The reset is a move too. Counting from 0, number ${k} is ${right}. HEAD~${k} would follow parents, and says nothing of where you have been.`,
          hints: ["Write down each commit HEAD was on, the reset's among them.", "HEAD@{0} is where it is now."],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "ops.git-recovery.rescued-log",
    concept: "ops.git-recovery",
    slot: "rc-reflog",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES);
        const base = ["Start", ...messages.splice(0, rng.int(0, 1))];
        const lost = messages.splice(0, rng.int(2, 3));
        const later = messages.splice(0, rng.int(0, 1));
        const from = 1 + later.length;
        const pick = rng.int(0, 1);
        const kept = lost.slice(0, lost.length - pick);
        const right = newestFirst([...base, ...kept]);
        const wrong = wrongOnes(right, [
          newestFirst([...base, ...later]),
          newestFirst([...base, ...lost]),
          newestFirst(kept),
          newestFirst([...base, ...lost.slice(0, -1)]),
          newestFirst([...base, ...kept, ...later]),
          newestFirst([...base, ...lost.slice(0, 1)]),
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            ...base.map(empty),
            "git switch -q -c trial",
            ...lost.map(empty),
            "git switch -q main",
            "git branch -q -D trial",
            ...later.map(empty),
            `git branch rescue 'HEAD@{${from + pick}}'`,
            "git log --format=%s rescue",
          ]),
          right,
          {
            explanation: `${later.length ? `HEAD's last move was the commit of ${later[0]}, and the one before it` : "HEAD's last move was"} the switch to main. Before that it was on ${lost.at(-1)}${pick ? `, and one move earlier on ${kept.at(-1)}` : ""}. The new branch is there, and reaches everything below.`,
            hints: [
              "Which commands moved HEAD after the last commit on trial?",
              "A branch reaches the commit it is on and all its parents.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.git-recovery.two-ways-back",
    concept: "ops.git-recovery",
    slot: "rc-reflog",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const values = rng.shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, 4);
        const back = rng.int(1, 3);
        const again = rng.pick([null, values[3] + 5]);
        const moves = [...values].reverse();
        moves.unshift(values[3 - back]);
        const line = values.slice(0, 4 - back);
        if (again !== null) {
          moves.unshift(again);
          line.push(again);
        }
        const k = rng.int(1, Math.min(line.length - 1, 3) || 1);
        if (line.length <= k || moves[k] === line.at(-1 - k)) return null;
        return shell(
          lines([
            "git init -q",
            ...values.flatMap((v, i) => saving("n.txt", String(v), `Set ${i + 1}`)),
            `git reset -q --hard HEAD~${back}`,
            ...(again === null ? [] : saving("n.txt", String(again), "Set again")),
            `git show HEAD~${k}:n.txt`,
            `git show 'HEAD@{${k}}':n.txt`,
          ]),
          `${line.at(-1 - k)}\n${moves[k]}`,
          {
            explanation: `HEAD~${k} follows parents: the branch holds ${line.join(", ")}, so it is ${line.at(-1 - k)}. HEAD@{${k}} follows the moves of HEAD, which has been on ${moves.join(", ")}, newest first and the reset with them, so it is ${moves[k]}.`,
            hints: [
              "One of the two follows parents, and the other follows where you have been.",
              "The reset is a move, and the commits after it have the older one as their parent.",
            ],
          },
        );
      });
    },
  }),

  // Bisect.
  quick({
    id: "ops.bisect.how-long",
    concept: "ops.bisect",
    slot: "bi-halve",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const k = rng.int(4, 10);
        const minutes = rng.int(2, 15);
        const n = 2 ** k;
        const right = k * minutes;
        const wrong = others(right, [n * minutes, (n / 2) * minutes, 2 * k * minutes, (k - 1) * minutes, k + minutes]);
        if (wrong.length < 3) return null;
        return {
          ...number(
            `The last commit you know is good is ${n} commits before the bad one. One run of the test takes ${minutes} minutes. How many minutes of testing does \`git bisect\` need to find the first bad commit?`,
            right,
            {
              check: `(${n}).bit_length() * ${minutes} - ${minutes}`,
              explanation: `${n} commits are in question, and each test halves them. ${n} is 2 to the power of ${k}, so ${k} tests are enough: ${k} × ${minutes} = ${right}.`,
              hints: ["How many commits are left after one test? After two?", `Which power of two is ${n}?`],
            },
          ),
          wrong,
        };
      });
    },
  }),
  quick({
    id: "ops.bisect.first-bad",
    concept: "ops.bisect",
    slot: "bi-run",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES).slice(0, 5);
        const limit = rng.int(4, 8) * 10;
        const culprit = rng.int(1, 4);
        const values = messages.map((_, i) => (i < culprit ? rng.int(1, limit - 1) : rng.int(limit, 99)));
        if (new Set(values).size < 5) return null;
        const right = messages[culprit];
        const item = shell(
          lines([
            "git init -q",
            ...messages.flatMap((m, i) => saving("ms.txt", String(values[i]), m)),
            "git bisect start HEAD HEAD~4 > /dev/null",
            `git bisect run sh -c 'test $(cat ms.txt) -lt ${limit}' > /dev/null`,
            "git log -1 --format=%s refs/bisect/bad",
          ]),
          right,
          {
            explanation: `The test passes while the number is below ${limit}. It holds ${values.join(", ")} in turn, so ${right}, with ${values[culprit]}, is the first commit to fail.`,
            hints: [
              "Which exit status does the test give when the number is too large?",
              "Look for the first commit that fails, not the worst.",
            ],
          },
        );
        return { ...item, wrong: rng.shuffle(messages.filter((m) => m !== right)).slice(0, 3) };
      });
    },
  }),
  short({
    id: "ops.bisect.commits-tested",
    concept: "ops.bisect",
    slot: "bi-halve",
    seconds: 120,
    make(rng) {
      const n = rng.pick([8, 8, 16]);
      const culprit = rng.int(1, n);
      const shift = rng.int(0, 4) * 10;
      const tested = hunted(n, culprit);
      const name = (i: number) => shift + i;
      return shell(
        lines([
          "git init -q",
          `for i in $(seq ${name(0)} ${name(n)}); do`,
          "  echo $i > step.txt",
          "  git add step.txt",
          '  git commit -q -m "Commit $i"',
          "done",
          `git bisect start HEAD HEAD~${n} > /dev/null`,
          "cat > .git/check <<'EOF'",
          "cat step.txt >> .git/tested",
          `test $(cat step.txt) -lt ${name(culprit)}`,
          "EOF",
          "git bisect run sh .git/check > /dev/null",
          "cat .git/tested",
        ]),
        tested.map(name).join("\n"),
        {
          explanation: `Commits ${name(1)} to ${name(n)} are in question, and the first to fail is ${name(culprit)}. Halving each time, bisect tests ${tested.map(name).join(", ")}. The last is known to be bad, so it is not tested again.`,
          hints: [
            `${name(0)} is known to be good and ${name(n)} to be bad.`,
            "Each time, take the last commit of the first half of those in question.",
            "A commit that fails stays in question, and one that passes does not.",
          ],
        },
        "The script writes down each commit that bisect has it test. What does this session print?",
      );
    },
  }),

  // Searching the history.
  quick({
    id: "ops.history-search.pickaxe",
    concept: "ops.history-search",
    slot: "hs-search",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES).slice(0, 5);
        const name = rng.pick(["rate", "seed", "steps", "clip"]);
        const [a, b] = rng.shuffle([1, 2, 3, 5, 6, 7, 8, 9]);
        const texts = [`${name} = ${a}`, ...rng.shuffle([b, b, a, b]).map((v) => `${name} = ${v}`)];
        // A commit that changes nothing would fail, so a repeated value gains a note.
        const shown = texts.map((t, i) => (i > 0 && texts[i - 1] === t ? `${t}  # note ${i}` : t));
        const sought = `${name} = ${b}`;
        const has = shown.map((t) => t.startsWith(sought));
        const changes = messages.filter((_, i) => has[i] !== (i > 0 && has[i - 1]));
        const holds = messages.filter((_, i) => has[i]);
        if (changes.length === holds.length && changes.every((c, i) => c === holds[i])) return null;
        const right = newestFirst(changes);
        const wrong = wrongOnes(right, [
          newestFirst(holds),
          newestFirst(changes.slice(0, 1)),
          newestFirst(messages.slice(1)),
          newestFirst(messages),
          changes.join("\n"),
        ]);
        if (wrong.length < 3 || new Set(shown).size < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            ...messages.flatMap((m, i) => saving("run.cfg", `"${shown[i]}"`, m)),
            `git log --format=%s -S '${sought}'`,
          ]),
          right,
          {
            explanation: `The text is there after ${holds.join(", ")}. What counts is where that changes from one commit to the next, and it does so at ${changes.join(" and ")}.`,
            hints: [
              `After each commit, is ${sought} in the file?`,
              "-S lists the commits where the answer changes, in or out.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "ops.history-search.by-path",
    concept: "ops.history-search",
    slot: "hs-search",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const [one, two] = rng.shuffle(FILES);
        const messages = rng.shuffle(MESSAGES).slice(0, 5);
        const touched = messages.map(() => rng.pick([[one], [two], [one, two]]));
        const listed = messages.filter((_, i) => touched[i].includes(one));
        const alone = messages.filter((_, i) => touched[i].length === 1 && touched[i][0] === one);
        if (listed.length < 2 || listed.length > 4 || alone.length === listed.length || alone.length === 0) return null;
        const right = newestFirst(listed);
        const wrong = wrongOnes(right, [
          newestFirst(alone),
          newestFirst(messages.filter((_, i) => touched[i].includes(two))),
          listed.join("\n"),
          listed.at(-1)!,
          newestFirst(messages),
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            ...messages.flatMap((m, i) => [
              ...touched[i].map((f) => `echo ${i + 1} > ${f}`),
              `git add ${touched[i].join(" ")}`,
              `git commit -q -m "${m}"`,
            ]),
            `git log --format=%s -- ${one}`,
          ]),
          right,
          {
            explanation: `The log is cut down to the commits that change ${one}, newest first: ${[...listed].reverse().join(", ")}. A commit that changes the other file as well is listed too.`,
            hints: [`Which commits add a new version of ${one}?`, "The newest comes first."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.history-search.blamed",
    concept: "ops.history-search",
    slot: "hs-blame",
    seconds: 120,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES).slice(0, 4);
        const names = rng.shuffle(["lr", "steps", "clip", "decay"]).slice(0, 3);
        type Line = { text: string; by: string };
        const versions: Line[][] = [
          names.slice(0, 2).map((n) => ({ text: `${n} = ${rng.int(1, 9)}`, by: messages[0] })),
        ];
        const kinds = rng.shuffle(["change", "change", "add"] as const);
        for (const [i, kind] of kinds.entries()) {
          const now = [...versions.at(-1)!];
          const by = messages[i + 1];
          if (kind === "add") now.splice(rng.int(0, 1), 0, { text: `${names[2]} = ${rng.int(1, 9)}`, by });
          else {
            const at = rng.int(0, now.length - 1);
            const [name, , old] = now[at].text.split(" ");
            now[at] = { text: `${name} = ${Number(old) + rng.int(10, 19)}`, by };
          }
          versions.push(now);
        }
        const last = versions.at(-1)!;
        if (new Set(last.map((l) => l.by)).size < 2) return null;
        return shell(
          lines([
            "git init -q",
            empty("Start"),
            ...versions.flatMap((v, i) => [
              `printf '${v.map((l) => `${l.text}\\n`).join("")}' > run.cfg`,
              "git add run.cfg",
              `git commit -q -m "${messages[i]}"`,
            ]),
            "for n in 1 2 3; do",
            "  git log -1 --format=%s $(git blame -s -L $n,$n run.cfg | cut -c1-7)",
            "done",
          ]),
          last.map((l) => l.by).join("\n"),
          {
            explanation: `The file ends as ${last.map((l) => l.text).join(", ")}. Each line belongs to the commit that last changed its text: ${last.map((l) => l.by).join(", ")}. A line pushed down by another is not changed.`,
            hints: [
              "Take the lines of the last version one by one.",
              "Go back until the version before has another text for it, or none.",
            ],
          },
          "The loop prints the message of the commit that `git blame` names for each line of `run.cfg`. What does this session print?",
        );
      });
    },
  }),
];

export const generators = generated(templates);
