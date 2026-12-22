import "server-only";
import { quick, retry, shell, short } from "@/content/make";
import { empty, lines, MESSAGES, saving, wrongOnes } from "@/content/ops";
import { generated, type Generator } from "@/engine/learn/items";

const FILES = ["load.py", "model.py", "train.py", "eval.py", "log.py", "plot.py", "config.py", "test.py"];
const newestFirst = (messages: string[]) => [...messages].reverse().join("\n");

const templates: Generator[] = [
  // Rebase.
  quick({
    id: "ops.rebase.log",
    concept: "ops.rebase",
    slot: "rb-copy",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES);
        const before = ["Start", ...messages.splice(0, rng.int(0, 1))];
        const mine = messages.splice(0, rng.int(2, 3));
        const theirs = messages.splice(0, rng.int(1, 2));
        const right = newestFirst([...before, ...theirs, ...mine]);
        const wrong = wrongOnes(right, [
          newestFirst([...before, ...mine, ...theirs]),
          newestFirst([...before, ...mine]),
          newestFirst([...before, ...theirs, ...[...mine].reverse()]),
          newestFirst([...before, ...theirs, ...mine, "Merge branch 'main' into feature"]),
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            ...before.map(empty),
            "git switch -q -c feature",
            ...mine.map(empty),
            "git switch -q main",
            ...theirs.map(empty),
            "git switch -q feature",
            "git rebase -q main",
            "git log --format=%s",
          ]),
          right,
          {
            explanation: `The commits only feature has, ${mine.join(" and ")}, are copied on top of main in their old order. main's own, ${theirs.join(" and ")}, stay where they are, below them. The log begins with the newest, and no merge commit is made.`,
            hints: ["Which commits does main have when the rebase starts?", "In which order are the copies made?"],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "ops.rebase.count",
    concept: "ops.rebase",
    slot: "rb-copy",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES);
        const before = ["Start", ...messages.splice(0, rng.int(0, 1))];
        const mine = messages.splice(0, rng.int(1, 3));
        const theirs = messages.splice(0, rng.int(1, 3));
        const how = rng.pick(["rebase", "merge"] as const);
        const all = before.length + mine.length + theirs.length;
        const right = how === "merge" ? all + 1 : all;
        const wrong = wrongOnes(String(right), [
          String(how === "merge" ? all : all + 1),
          String(all + mine.length),
          String(before.length + mine.length),
          String(all + 2),
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            ...before.map(empty),
            "git switch -q -c feature",
            ...mine.map(empty),
            "git switch -q main",
            ...theirs.map(empty),
            "git switch -q feature",
            how === "merge" ? 'git merge -q -m "Bring in main" main' : "git rebase -q main",
            "git rev-list --count HEAD",
          ]),
          String(right),
          {
            explanation:
              how === "merge"
                ? `The branch reaches ${before.length} from before the split, ${mine.length} of its own, ${theirs.length} of main's, and the merge commit that joins them: ${right}.`
                : `The branch reaches ${before.length} from before the split, ${theirs.length} of main's, and a copy of each of its own ${mine.length}: ${right}. The old commits are in the store still, but no branch reaches them.`,
            hints: ["git rev-list --count counts the commits HEAD reaches.", "Is a merge commit made?"],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.rebase.new-ids",
    concept: "ops.rebase",
    slot: "rb-copy",
    seconds: 90,
    make(rng) {
      const messages = rng.shuffle(MESSAGES);
      const mine = messages.splice(0, rng.int(2, 4));
      const theirs = messages.splice(0, rng.int(0, 3));
      const right = theirs.length === 0 ? 0 : mine.length + theirs.length;
      return shell(
        lines([
          "git init -q",
          empty("Start"),
          "git switch -q -c feature",
          ...mine.map(empty),
          "git rev-list feature > old-ids",
          "git switch -q main",
          ...theirs.map(empty),
          "git switch -q feature",
          "git rebase -q main",
          "git rev-list feature | grep -v -c -f old-ids",
        ]),
        String(right),
        {
          explanation:
            theirs.length === 0
              ? "main has gained nothing, so the branch stands on its newest commit already. There is nothing to copy, and every id is an old one: 0."
              : `The last line counts the commits feature reaches now and did not before: ${theirs.length} that main has gained, and ${mine.length} copies, each with a new id because its parent is another commit. ${theirs.length} + ${mine.length} = ${right}.`,
          hints: [
            "grep -v -c -f old-ids counts the lines that are not in old-ids.",
            "Has main moved since the branch began?",
            "The branch reaches main's commits too, after the rebase.",
          ],
        },
        "What does this session print? `git rev-list feature` lists the id of every commit that `feature` reaches.",
      );
    },
  }),

  // Fixups.
  quick({
    id: "ops.fixups.amended-log",
    concept: "ops.fixups",
    slot: "fx-amend",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const messages = rng.shuffle(MESSAGES);
        const script: string[] = [];
        const log: string[] = [];
        const everything: string[] = [];
        const kinds = rng.shuffle(["new", "new", "new", "amend", rng.pick(["new", "amend"])]);
        for (const kind of ["new", ...kinds]) {
          const message = messages.pop()!;
          everything.push(message);
          if (kind === "amend") {
            script.push(`git commit -q --amend --allow-empty -m "${message}"`);
            log.pop();
          } else script.push(empty(message));
          log.push(message);
        }
        const right = newestFirst(log);
        const wrong = wrongOnes(right, [
          newestFirst(everything),
          newestFirst(everything.filter((m) => !log.includes(m) || m === everything[0])),
          log.join("\n"),
          newestFirst(log.slice(0, -1)),
          newestFirst(log.slice(1)),
        ]);
        if (wrong.length < 3) return null;
        const item = shell(lines(["git init -q", ...script, "git log --format=%s"]), right, {
          explanation: `Each --amend puts its commit in the place of the last one, whose message is seen no more. ${everything.length} commands leave ${log.length} commits, and the log begins with the newest.`,
          hints: ["Strike out the commit before each --amend.", "Then read the rest from the bottom up."],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "ops.fixups.which-commit",
    concept: "ops.fixups",
    slot: "fx-squash",
    seconds: 60,
    make(rng) {
      const files = rng.shuffle(FILES).slice(0, 3);
      const messages = rng.shuffle(MESSAGES).slice(0, 3);
      const target = rng.int(0, 2);
      const back = 2 - target;
      const extra = rng.shuffle(FILES.filter((f) => !files.includes(f)))[0];
      const ask = rng.int(0, 2);
      const held = (i: number) => [files[i], ...(i === target ? [extra] : [])].sort().join("\n");
      const right = held(ask);
      const wrong = wrongOnes(right, [
        [files[ask], extra].sort().join("\n"),
        files[ask],
        extra,
        [...files.slice(0, ask + 1), extra].sort().join("\n"),
        files[(ask + 1) % 3],
      ]);
      const at = (n: number) => (n === 0 ? "HEAD" : `HEAD~${n}`);
      const item = shell(
        lines([
          "git init -q",
          empty("Start"),
          "git switch -q -c feature",
          ...files.flatMap((f, i) => saving(f, "1", messages[i])),
          `echo 1 > ${extra}`,
          `git add ${extra}`,
          `git commit -q --fixup ${at(back)}`,
          "git rebase -q --autosquash main",
          `git show --name-only --format= ${at(2 - ask)}`,
        ]),
        right,
        {
          explanation: `When the fixup was made, ${at(back)} was ${messages[target]}, so the rebase folds ${extra} into that commit. Three commits are left again, and ${at(2 - ask)} is ${messages[ask]}, which ${ask === target ? `now holds ${extra} as well` : "is not the one that was corrected"}.`,
          hints: [
            "Which commit does the fixup correct?",
            "After the rebase the fixup is no commit of its own. Count back again from HEAD.",
          ],
        },
        "What does this session print? `git show --name-only --format=` names the files that one commit changed.",
      );
      return { ...item, wrong };
    },
  }),
  short({
    id: "ops.fixups.log-after-squash",
    concept: "ops.fixups",
    slot: "fx-squash",
    seconds: 100,
    make(rng) {
      const count = rng.int(3, 4);
      const messages = rng.shuffle(MESSAGES).slice(0, count);
      const files = rng.shuffle(FILES).slice(0, count);
      const targets = rng
        .shuffle(messages.map((_, i) => i))
        .slice(0, 2)
        .sort((a, b) => a - b);
      const script = files.flatMap((f, i) => saving(f, "1", messages[i]));
      // Each fixup is a commit too, so the second counts back over the first.
      const fixes = targets.flatMap((t, k) => {
        const back = count - 1 - t + k;
        return [`echo 2 >> ${files[t]}`, `git commit -q -a --fixup ${back === 0 ? "HEAD" : `HEAD~${back}`}`];
      });
      const counted = rng.pick([true, false]);
      const right = counted
        ? `${count + 2}\n${count}`
        : [`fixup! ${messages[targets[1]]}`, messages[count - 1]].join("\n");
      return shell(
        lines([
          "git init -q",
          empty("Start"),
          "git switch -q -c feature",
          ...script,
          ...fixes,
          counted ? "git rev-list --count main.." : "git log -1 --format=%s",
          "git rebase -q --autosquash main",
          counted ? "git rev-list --count main.." : "git log -1 --format=%s",
        ]),
        right,
        {
          explanation: `Before the rebase each fixup is a commit of its own, after the ${count} others${counted ? `: ${count + 2} in all` : ", so the newest is the second of them"}. The rebase folds ${messages[targets[0]]}'s and ${messages[targets[1]]}'s corrections into those two, and ${count} commits are left${counted ? "" : `, of which ${messages[count - 1]} is the newest`}.`,
          hints: [
            "A fixup is an ordinary commit until the rebase.",
            counted ? "main.. means the commits main does not have." : "What does Git call a fixup commit?",
          ],
        },
      );
    },
  }),

  // Undoing.
  quick({
    id: "ops.undo.status",
    concept: "ops.undo",
    slot: "un-reset",
    seconds: 55,
    make(rng) {
      const [old, added, loose] = rng.shuffle(FILES);
      const mode = rng.pick(["soft", "mixed", "hard"] as const);
      const letters = {
        soft: [`M  ${old}`, `A  ${added}`],
        mixed: [` M ${old}`, `?? ${added}`],
        hard: [],
      } as const;
      /** Tracked files come first in order of name, then the untracked ones. */
      const status = (m: keyof typeof letters) => {
        const all = [...letters[m], `?? ${loose}`];
        const name = (l: string) => l.slice(3);
        const byName = (a: string, b: string) => (name(a) < name(b) ? -1 : 1);
        return [
          ...all.filter((l) => !l.startsWith("??")).sort(byName),
          ...all.filter((l) => l.startsWith("??")).sort(byName),
        ].join("\n");
      };
      const right = status(mode);
      const others = (["soft", "mixed", "hard"] as const).filter((m) => m !== mode).map(status);
      const wrong = wrongOnes(right, [
        ...others,
        [` M ${old}`, ` M ${added}`, `?? ${loose}`].join("\n"),
        `A  ${added}`,
      ]);
      const item = shell(
        lines([
          "git init -q",
          ...saving(old, "1", "One"),
          `echo 2 > ${old}`,
          `echo 1 > ${added}`,
          `git add ${old} ${added}`,
          'git commit -q -m "Two"',
          `echo 1 > ${loose}`,
          `git reset -q --${mode} HEAD~1`,
          "git status --short",
        ]),
        right,
        {
          explanation:
            mode === "soft"
              ? `--soft moves only the branch. Two's changes are still staged, so ${old} is modified and ${added} added, both in the first column. ${loose} was never staged.`
              : mode === "mixed"
                ? `--mixed empties the staging area and leaves the files. ${old} differs from One, in the second column, and One does not know ${added}, so it is untracked, as ${loose} is.`
                : `--hard makes the files what One has, so ${old} is as it was and ${added} is gone. ${loose} is in no commit and was never staged, so Git leaves it alone.`,
          hints: [
            "The first column is what is staged, and the second what is changed in the files only.",
            `What does --${mode} do to the staging area, and to the files?`,
          ],
        },
      );
      return { ...item, wrong };
    },
  }),
  quick({
    id: "ops.undo.files-left",
    concept: "ops.undo",
    slot: "un-revert",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const files = rng.shuffle(FILES).slice(0, 4);
        const back = rng.int(1, 2);
        const how = rng.pick(["revert", "reset"] as const);
        const sorted = (fs: string[]) => [...fs].sort().join("\n");
        const gone = files[3 - back];
        const reverted = `${sorted(files.filter((f) => f !== gone))}\n5`;
        const cut = `${sorted(files.slice(0, 4 - back))}\n${4 - back}`;
        const right = how === "revert" ? reverted : cut;
        const wrong = wrongOnes(right, [
          how === "revert" ? cut : reverted,
          `${sorted(files.filter((f) => f !== gone))}\n3`,
          `${sorted(files)}\n5`,
          `${sorted(files.slice(0, 4 - back))}\n5`,
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            "git init -q",
            ...files.flatMap((f, i) => saving(f, "1", ["One", "Two", "Three", "Four"][i])),
            how === "revert" ? `git revert --no-edit HEAD~${back} > /dev/null` : `git reset -q --hard HEAD~${back}`,
            "ls",
            "git rev-list --count HEAD",
          ]),
          right,
          {
            explanation:
              how === "revert"
                ? `HEAD~${back} is ${["One", "Two", "Three"][3 - back]}, which added ${gone}. The revert deletes that file in a fifth commit, and leaves what the others added.`
                : `The branch goes back ${back === 1 ? "one commit" : "two commits"}, and --hard sets the files to what is left: ${4 - back} commits, with the files they added.`,
            hints: [
              `Which commit is HEAD~${back}?`,
              how === "revert" ? "A revert undoes one commit, by adding one." : "A reset undoes every commit after it.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "ops.undo.what-is-in-it",
    concept: "ops.undo",
    slot: "un-reset",
    seconds: 100,
    make(rng) {
      const file = rng.pick(FILES);
      const steps = rng.int(3, 4);
      const back = rng.int(1, steps - 1);
      const mode = rng.pick(["soft", "mixed", "hard"] as const);
      const values = rng.shuffle([10, 20, 30, 40, 50, 60, 70, 80, 90]).slice(0, steps);
      const inCommit = values[steps - 1 - back];
      const inFile = mode === "hard" ? inCommit : values[steps - 1];
      const left = steps - back;
      return shell(
        lines([
          "git init -q",
          ...values.flatMap((v, i) => saving(file, String(v), `Set ${i + 1}`)),
          `git reset -q --${mode} HEAD~${back}`,
          `cat ${file}`,
          `git show HEAD:${file}`,
          "git rev-list --count HEAD",
        ]),
        `${inFile}\n${inCommit}\n${left}`,
        {
          explanation: `The branch is ${back === 1 ? "one commit" : `${back} commits`} back, on Set ${left}, whose ${file} holds ${inCommit}, and it reaches ${left === 1 ? "one commit" : `${left} commits`}. --${mode} ${mode === "hard" ? "makes the file say the same" : `leaves the file as it was, at ${inFile}`}.`,
          hints: ["git show HEAD:file prints the file as the commit has it.", `Does --${mode} write to your files?`],
        },
      );
    },
  }),
];

export const generators = generated(templates);
