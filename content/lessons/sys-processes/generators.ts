import "server-only";
import { mistakes } from "@/content/algebra";
import { number, program, quick, retry, shell, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const fenced = (code: string[]) => "```c\n" + code.join("\n") + "\n```";

const SIGNALS = [
  { name: "SIGHUP", n: 1 },
  { name: "SIGINT", n: 2 },
  { name: "SIGQUIT", n: 3 },
  { name: "SIGKILL", n: 9 },
  { name: "SIGSEGV", n: 11 },
  { name: "SIGPIPE", n: 13 },
  { name: "SIGTERM", n: 15 },
] as const;

/** A mode's nine letters, as ls -l shows them. */
const letters = (mode: number) =>
  Array.from({ length: 9 }, (_, i) => (mode & (1 << (8 - i)) ? "rwx"[i % 3] : "-")).join("");

/** A mode's three octal digits, as a number written in decimal: 0o750 is 750. */
const digits = (mode: number) => Number(mode.toString(8));

/** A random tree of processes under one root, as a table from each PID to its parent's, with PIDs rising down the tree. */
function processTree(rng: Rng, root: number): Record<number, number> {
  const parents: Record<number, number> = {};
  const pids = [root];
  let next = root + rng.int(1, 5);
  const count = rng.int(5, 8);
  for (let i = 0; i < count; i++) {
    parents[next] = rng.pick(pids);
    pids.push(next);
    next += rng.int(1, 9);
  }
  return parents;
}

/** Every process below pid, breadth first, children in increasing order of PID. */
function below(parents: Record<number, number>, pid: number): number[] {
  const found: number[] = [];
  const queue = [pid];
  while (queue.length) {
    const p = queue.shift()!;
    const children = Object.keys(parents)
      .map(Number)
      .filter((c) => parents[c] === p)
      .sort((a, b) => a - b);
    found.push(...children);
    queue.push(...children);
  }
  return found;
}

const pyDict = (d: Record<number, number | string>) =>
  `{${Object.entries(d)
    .map(([k, v]) => `${k}: ${typeof v === "string" ? JSON.stringify(v) : v}`)
    .join(", ")}}`;

const templates: Generator[] = [
  // Processes.
  quick({
    id: "sys.processes.status",
    concept: "sys.processes",
    slot: "proc-signals",
    seconds: 40,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const { name, n } = rng.pick(SIGNALS);
        const value = 128 + n;
        const item = number(
          `A process is killed by \`${name}\`, signal ${n}. What exit status does the shell then show in \`$?\`?`,
          value,
          {
            check: `128 + ${n}`,
            explanation: `A shell shows a process killed by signal n as 128 + n, so signal ${n} gives ${value}.`,
            hints: ["A death by signal is shown as 128 plus the signal's number.", `${name} is ${n}.`],
          },
        );
        return { ...item, wrong: mistakes(String(value), [n, 128, 256 - n, 127 + n].map(String)) };
      }
      const n = rng.int(257, 900);
      const value = n % 256;
      const item = number(`A program ends with \`exit(${n})\`. What exit status does its parent see?`, value, {
        check: `${n} % 256`,
        explanation: `An exit status is a single byte, 0 to 255, so only ${n} modulo 256 is kept: ${value}.`,
        hints: ["What is the largest exit status?", "Only the status modulo 256 is kept."],
      });
      return { ...item, wrong: mistakes(String(value), [n, 255, value + 1, n - 255].map(String)) };
    },
  }),
  quick({
    id: "sys.processes.forks",
    concept: "sys.processes",
    slot: "proc-fork",
    seconds: 55,
    make(rng) {
      const kind = rng.pick(["doubling", "printing", "exiting", "both"] as const);
      const ask =
        "A program starts as one process and runs these lines, every process carrying on from where fork returned.";
      if (kind === "doubling" || kind === "printing") {
        const k = rng.int(2, 7);
        const value = 2 ** k;
        const code = [
          `for (int i = 0; i < ${k}; i++) {`,
          "    fork();",
          "}",
          ...(kind === "printing" ? ['printf("hi\\n");'] : []),
        ];
        const item = number(
          `${ask} ${kind === "printing" ? "How many times is hi printed?" : "How many processes are there at the end, the first one included?"}\n\n${fenced(code)}`,
          value,
          {
            check: `2 ** ${k}`,
            explanation: `Every process, the children included, goes on round the loop, so each of the ${k} forks doubles the number of processes: 2 to the ${k} is ${value}.${kind === "printing" ? " Each of them prints hi once, after the loop." : ""}`,
            hints: [
              "A child carries on round the loop from where it was made.",
              "What does each fork do to the number of processes?",
            ],
          },
        );
        return { ...item, wrong: mistakes(String(value), [k + 1, 2 * k, value - 1, 2 ** (k - 1)].map(String)) };
      }
      if (kind === "exiting") {
        const k = rng.int(2, 12);
        const value = k + 1;
        const item = number(
          `${ask} A child, for which fork returns 0, returns from main at once. How many processes were there in all, the first one included?\n\n${fenced([`for (int i = 0; i < ${k}; i++) {`, "    if (fork() == 0) {", "        return 0;", "    }", "}"])}`,
          value,
          {
            check: `${k} + 1`,
            explanation: `Only the first process goes round the loop: each child returns from main straight away. So it forks ${k} children, one a pass, and with itself that makes ${value}.`,
            hints: ["Which processes go round the loop again?", "A child returns from main at once."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [2 ** k, k, 2 * k, k + 2].map(String)) };
      }
      const a = rng.int(1, 3);
      const b = rng.int(1, 4);
      const value = 2 ** a * (b + 1);
      const item = number(
        `${ask} A child made in the second loop returns from main at once. How many processes were there in all, the first one included?\n\n${fenced([`for (int i = 0; i < ${a}; i++) {`, "    fork();", "}", `for (int j = 0; j < ${b}; j++) {`, "    if (fork() == 0) {", "        return 0;", "    }", "}"])}`,
        value,
        {
          check: `2 ** ${a} * (${b} + 1)`,
          explanation: `The first loop doubles the processes ${a} ${a === 1 ? "time" : "times"}, making ${2 ** a}. In the second loop each of those forks ${b} ${b === 1 ? "child" : "children"} that end at once, so each brings ${b} more: ${2 ** a} + ${2 ** a} × ${b} = ${value}.`,
          hints: [
            "Count the processes after the first loop.",
            "In the second loop only those processes go round; each child ends at once.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(value), [2 ** (a + b), 2 ** a + b, 2 ** a * b, value + 1].map(String)) };
    },
  }),
  quick({
    id: "sys.processes.chain",
    concept: "sys.processes",
    slot: "proc-signals",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const a = rng.pick([0, 0, 1, 2, 3, 7, 42]);
        const b = rng.pick([0, 1, 4, 5, 9, 64]);
        const first = a === 0 ? "ok one" : `one failed: ${a}`;
        const second = b === 0 ? "ok two" : `two failed: ${b}`;
        const answer = `${first}\n${second}`;
        const flip = (x: number, ok: string, name: string) => (x === 0 ? `${name} failed: 0` : ok);
        const wrong = mistakes(answer, [
          `${flip(a, "ok one", "one")}\n${second}`,
          `${first}\n${flip(b, "ok two", "two")}`,
          `${flip(a, "ok one", "one")}\n${flip(b, "ok two", "two")}`,
          `${a === 0 ? "ok one" : "one failed: 1"}\n${b === 0 ? "ok two" : "two failed: 1"}`,
        ]);
        if (wrong.length < 3) return null;
        const item = shell(
          lines([
            `sh -c 'exit ${a}' && echo "ok one" || echo "one failed: $?"`,
            `sh -c 'exit ${b}' && echo "ok two" || echo "two failed: $?"`,
          ]),
          answer,
          {
            explanation: `An exit status of 0 is success, so && runs its echo and || is skipped; any other status is failure, so && is skipped and || runs, while the last status is still the failed one. The first exits with ${a} and the second with ${b}.`,
            hints: [
              "&& runs what follows only after success, || only after failure.",
              "The status shown is that of the command just before.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.processes.wrap",
    concept: "sys.processes",
    slot: "proc-signals",
    seconds: 60,
    make(rng) {
      const n = rng.int(256, 1100);
      return shell(lines([`bash -c 'exit ${n}'`, "echo $?"]), String(n % 256), {
        explanation: `An exit status is a single byte, 0 to 255, so only ${n} modulo 256 is kept: ${n % 256}.`,
        hints: ["What is the largest exit status?", "Only the status modulo 256 is kept."],
      });
    },
  }),
  short({
    id: "sys.processes.tree",
    concept: "sys.processes",
    slot: "proc-fork",
    seconds: 100,
    make(rng) {
      return retry(() => {
        const root = rng.pick([1, 100, 200]);
        const parents = processTree(rng, root);
        const pids = Object.keys(parents).map(Number);
        const inner = pids.filter((p) => below(parents, p).length >= 2);
        if (inner.length === 0) return null;
        const pick = rng.pick(inner);
        const found = below(parents, pick);
        const table = ["PID  PARENT", ...pids.map((p) => `${String(p).padEnd(4)} ${parents[p]}`)].join("\n");
        return number(
          `Here are the processes under ${root}, each with the PID of its parent. If process ${pick} and every process below it, its children, their children and so on, are stopped, how many processes are stopped?\n\n\`\`\`\n${table}\n\`\`\``,
          found.length + 1,
          {
            check: `len(${JSON.stringify(found)}) + 1`,
            explanation: `Searching down from ${pick}, a level at a time: its descendants are ${found.join(", ")}. With ${pick} itself that makes ${found.length + 1}.`,
            hints: [
              `Which processes have ${pick} as their parent?`,
              "Then which have those as their parent, and so on down.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.processes.write",
    concept: "sys.processes",
    slot: "proc-fork",
    make(rng) {
      const kind = rng.pick(["descendants", "ancestors", "status"] as const);
      if (kind === "descendants") {
        const parents = processTree(rng, 1);
        const inner = Object.keys(parents)
          .map(Number)
          .filter((p) => below(parents, p).length >= 1);
        const pick = inner.length > 0 ? rng.pick(inner) : 1;
        return program(
          `A table of processes maps each PID to its parent's PID. Define \`descendants(parents, pid)\` that returns every process below \`pid\`, its children, their children and so on, in breadth-first order, visiting each process's children in increasing order of PID. Then print \`descendants(${pyDict(parents)}, ${pick})\`.`,
          {
            fileName: "descendants.py",
            starterCode: "def descendants(parents, pid):\n    return []\n",
            tests: `def test_none():\n    expect_equal(descendants({2: 1}, 2), [])\n\n\ndef test_breadth_first():\n    parents = {2: 1, 3: 1, 4: 2, 5: 3, 6: 4}\n    expect_equal(descendants(parents, 1), [2, 3, 4, 5, 6])\n    expect_equal(descendants(parents, 2), [4, 6])\n\n\ndef test_order():\n    expect_equal(descendants({9: 1, 5: 1, 7: 5}, 1), [5, 9, 7])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${below(parents, pick).join(", ")}]\n`)})\n`,
          },
          `from collections import deque\n\n\ndef descendants(parents, pid):\n    children = {}\n    for child, parent in parents.items():\n        children.setdefault(parent, []).append(child)\n    found = []\n    queue = deque([pid])\n    while queue:\n        for child in sorted(children.get(queue.popleft(), [])):\n            found.append(child)\n            queue.append(child)\n    return found\n\n\nprint(descendants(${pyDict(parents)}, ${pick}))\n`,
          ["First turn the table round: for each parent, its children.", "Then search breadth first with a queue."],
        );
      }
      if (kind === "ancestors") {
        const parents = processTree(rng, 1);
        const pids = Object.keys(parents).map(Number);
        const pick = pids[pids.length - 1];
        const chain: number[] = [];
        for (let p = pick; p in parents; p = parents[p]) chain.push(parents[p]);
        return program(
          `A table of processes maps each PID to its parent's PID; the first process, init, has PID 1 and no entry. Define \`ancestors(parents, pid)\` that returns the PIDs of the parent of \`pid\`, its parent's parent, and so on up to 1, in that order. Then print \`ancestors(${pyDict(parents)}, ${pick})\`.`,
          {
            fileName: "ancestors.py",
            starterCode: "def ancestors(parents, pid):\n    return []\n",
            tests: `def test_init():\n    expect_equal(ancestors({}, 1), [])\n\n\ndef test_child_of_init():\n    expect_equal(ancestors({5: 1}, 5), [1])\n\n\ndef test_chain():\n    expect_equal(ancestors({2: 1, 3: 2, 4: 3, 9: 1}, 4), [3, 2, 1])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${chain.join(", ")}]\n`)})\n`,
          },
          `def ancestors(parents, pid):\n    found = []\n    while pid in parents:\n        pid = parents[pid]\n        found.append(pid)\n    return found\n\n\nprint(ancestors(${pyDict(parents)}, ${pick}))\n`,
          ["Look up the parent, then the parent's parent.", "Stop at a PID with no entry, which is init."],
        );
      }
      const exited = rng.int(0, 1) === 0;
      const code = exited ? rng.int(1, 120) : rng.pick(SIGNALS).n;
      const status = exited ? code << 8 : code;
      return program(
        `On Linux, \`wait\` gives a parent a raw status: if its lowest 7 bits are not 0, they are the number of the signal that killed the child; otherwise the child exited, and its exit status is the next 8 bits up. Define \`shell_status(status)\` that returns the \`$?\` a shell would show: the exit status, or 128 plus the signal. Then print \`shell_status(${status})\`.`,
        {
          fileName: "status.py",
          starterCode: "def shell_status(status):\n    return status\n",
          tests: `def test_exited():\n    expect_equal(shell_status(0), 0)\n    expect_equal(shell_status(3 << 8), 3)\n    expect_equal(shell_status(255 << 8), 255)\n\n\ndef test_killed():\n    expect_equal(shell_status(9), 137)\n    expect_equal(shell_status(15), 143)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${exited ? code : 128 + code}\n`)})\n`,
        },
        `def shell_status(status):\n    signal = status & 0x7F\n    if signal:\n        return 128 + signal\n    return (status >> 8) & 0xFF\n\n\nprint(shell_status(${status}))\n`,
        ["status & 0x7F keeps the lowest 7 bits.", "When those are 0, shift the status right by 8 and keep a byte."],
      );
    },
  }),

  // Files and permissions.
  quick({
    id: "sys.files.octal",
    concept: "sys.files",
    slot: "fs-perms",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const mode = rng.pick([7, 6, 5, 4]) * 64 + rng.int(0, 7) * 8 + rng.int(0, 7);
        const value = digits(mode);
        const s = letters(mode);
        const reversed = Number(
          [0, 3, 6]
            .map((i) => [...s.slice(i, i + 3)].reduce((n, c, j) => n + (c === "-" ? 0 : [1, 2, 4][j]), 0))
            .join(""),
        );
        const wrong = mistakes(
          String(value),
          [reversed, Number(String(value).split("").reverse().join("")), value + 1, value - 10].map(String),
        );
        if (wrong.length < 3 || value % 111 === 0) return null;
        const item = number(`What is the mode \`${s}\` in octal, as three digits?`, value, {
          check: `int(oct(0b${mode.toString(2)})[2:])`,
          explanation: `Each group of three letters is one digit, r worth 4, w worth 2 and x worth 1: ${[0, 3, 6]
            .map((i) => `${s.slice(i, i + 3)} is ${(mode >> (6 - i)) & 7}`)
            .join(", ")}. So the mode is ${String(value).padStart(3, "0")}.`,
          hints: ["Split the nine letters into three groups of three.", "r is 4, w is 2 and x is 1."],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.files.letters",
    concept: "sys.files",
    slot: "fs-perms",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const mode = rng.pick([7, 6, 5, 4]) * 64 + rng.int(0, 7) * 8 + rng.int(0, 7);
        const s = letters(mode);
        const owner = (mode >> 6) & 7;
        const wrong = mistakes(s, [
          letters(((mode & 7) << 6) | (mode & 0o70) | owner),
          letters(mode ^ 0o111),
          letters(mode | 0o044),
          letters(mode & 0o770),
        ]);
        if (wrong.length < 3) return null;
        const item = word(
          `How does \`ls -l\` show the mode ${digits(mode).toString().padStart(3, "0")}, as nine letters and dashes?`,
          s,
          {
            check: `__import__("stat").filemode(0o${mode.toString(8)})[1:]`,
            explanation: `Each digit is one group of three letters, from the owner to everyone else, with 4 for r, 2 for w and 1 for x: ${[
              6, 3, 0,
            ]
              .map((k) => `${(mode >> k) & 7} is ${letters(((mode >> k) & 7) << 6).slice(0, 3)}`)
              .join(", ")}.`,
            hints: ["Each digit is one group of three letters.", "Split each digit into 4, 2 and 1."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.files.umask",
    concept: "sys.files",
    slot: "fs-perms",
    seconds: 50,
    make(rng) {
      const umask = rng.pick([
        0o022, 0o027, 0o077, 0o002, 0o007, 0o037, 0o026, 0o033, 0o066, 0o023, 0o073, 0o017, 0o006, 0o003, 0o011, 0o044,
        0o055, 0o012, 0o021, 0o035,
      ]);
      const dir = rng.int(0, 1) === 1;
      const mode = (dir ? 0o777 : 0o666) & ~umask;
      const value = digits(mode);
      const u = umask.toString(8).padStart(3, "0");
      const item = number(
        `With \`umask ${u}\`, what mode does a new ${dir ? "directory" : "file"} get, as three octal digits?`,
        value,
        {
          check: `int(oct(0o${dir ? 777 : 666} & ~0o${u})[2:])`,
          explanation: `A new ${dir ? "directory" : "file"} starts at ${dir ? 777 : 666}, and the umask's bits are cleared: ${dir ? 777 : 666} & ~${u} is ${String(value).padStart(3, "0")}.`,
          hints: [
            `What mode does a new ${dir ? "directory" : "file"} start from?`,
            "Clear each bit the umask has set.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [
            digits((dir ? 0o666 : 0o777) & ~umask),
            Number(u),
            digits((dir ? 0o777 : 0o666) - umask),
            digits(0o777 ^ umask),
          ].map(String),
        ),
      };
    },
  }),
  short({
    id: "sys.files.chmod",
    concept: "sys.files",
    slot: "fs-perms",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const OPS = [
          { op: "u+x", f: (m: number) => m | 0o100 },
          { op: "g+w", f: (m: number) => m | 0o020 },
          { op: "o-r", f: (m: number) => m & ~0o004 },
          { op: "go-r", f: (m: number) => m & ~0o044 },
          { op: "a+x", f: (m: number) => m | 0o111 },
          { op: "u-w", f: (m: number) => m & ~0o200 },
          { op: "g-r", f: (m: number) => m & ~0o040 },
          { op: "o+w", f: (m: number) => m | 0o002 },
        ];
        const picked = rng.shuffle(OPS).slice(0, 2);
        let mode = 0o644;
        for (const p of picked) mode = p.f(mode);
        if (mode === 0o644) return null;
        const ops = picked.map((p) => p.op).join(",");
        return shell(
          lines(["umask 022", "touch run.sh", `chmod ${ops} run.sh`, "stat -c %a run.sh"]),
          mode.toString(8),
          {
            explanation: `With umask 022 the new file is 644, rw-r--r--. ${picked
              .map((p) => p.op)
              .join(
                " then ",
              )} ${picked.length > 1 ? "set and clear" : "sets or clears"} only the bits they name, u for the owner, g the group, o everyone else and a all three, leaving ${mode.toString(8)}.`,
            hints: [
              "What mode does touch give a new file with umask 022?",
              "+ sets bits and - clears them; the rest stay.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sys.files.descriptors",
    concept: "sys.files",
    slot: "fs-fds",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const open = new Set([0, 1, 2]);
        const steps: string[] = [];
        const lowest = () => {
          let fd = 0;
          while (open.has(fd)) fd++;
          return fd;
        };
        const names = ["a.txt", "b.txt", "c.txt", "d.txt", "e.txt"];
        let last = -1;
        for (let i = 0; i < 4; i++) {
          if (i > 0 && rng.int(0, 2) === 0) {
            const fd = rng.pick([...open].filter((f) => f >= 0));
            open.delete(fd);
            steps.push(`close(${fd});`);
          } else {
            last = lowest();
            open.add(last);
            steps.push(`int fd${i} = open("${names[i]}", O_RDONLY);`);
          }
        }
        last = lowest();
        open.add(last);
        steps.push(`int last = open("${names[4]}", O_RDONLY);`);
        if (!steps.some((s) => s.startsWith("close"))) return null;
        return number(
          `A process starts with descriptors 0, 1 and 2 open and runs these lines, every open succeeding. What number does \`last\` get?\n\n${fenced(steps)}`,
          last,
          {
            check: String(last),
            explanation: `Each open takes the lowest number not in use, and close frees a number for the next open. Following the lines, the numbers in use before the last open are ${[
              ...open,
            ]
              .filter((f) => f !== last)
              .sort((a, b) => a - b)
              .join(", ")}, so it gets ${last}.`,
            hints: [
              "Keep a list of the numbers in use, starting 0, 1, 2.",
              "open takes the lowest number free, even one freed by close.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.files.write",
    concept: "sys.files",
    slot: "fs-perms",
    make(rng) {
      const kind = rng.pick(["string", "umask", "can"] as const);
      const mode = rng.pick([7, 6, 5]) * 64 + rng.int(0, 7) * 8 + rng.int(0, 7);
      if (kind === "string") {
        return program(
          `Define \`mode_string(mode)\` that returns the nine letters \`ls -l\` shows for a mode such as \`0o750\`, working them out from the mode's bits. Then print \`mode_string(0o${mode.toString(8)})\`.`,
          {
            fileName: "modes.py",
            starterCode: 'def mode_string(mode):\n    return "---------"\n',
            tests: `def test_examples():\n    expect_equal(mode_string(0o755), "rwxr-xr-x")\n    expect_equal(mode_string(0o600), "rw-------")\n    expect_equal(mode_string(0), "---------")\n    expect_equal(mode_string(0o777), "rwxrwxrwx")\n    expect_equal(mode_string(0o421), "r---w---x")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${letters(mode)}\n`)})\n`,
          },
          `def mode_string(mode):\n    out = ""\n    for shift in [6, 3, 0]:\n        bits = (mode >> shift) & 0o7\n        out += "r" if bits & 4 else "-"\n        out += "w" if bits & 2 else "-"\n        out += "x" if bits & 1 else "-"\n    return out\n\n\nprint(mode_string(0o${mode.toString(8)}))\n`,
          [
            "(mode >> 6) & 0o7 is the owner's three bits; shift by 3 and 0 for the others.",
            "In each group, 4 is r, 2 is w and 1 is x.",
          ],
        );
      }
      if (kind === "umask") {
        const umask = rng.pick([0o022, 0o027, 0o077, 0o002]);
        const u = umask.toString(8).padStart(3, "0");
        return program(
          `Define \`new_mode(umask, is_dir)\` that returns the mode a new file, or a new directory when \`is_dir\` is true, gets under a umask: 0o666 for a file or 0o777 for a directory, with the umask's bits cleared. Then print \`oct(new_mode(0o${u}, False))\` and \`oct(new_mode(0o${u}, True))\` on one line.`,
          {
            fileName: "umask.py",
            starterCode: "def new_mode(umask, is_dir):\n    return 0o666\n",
            tests: `def test_usual():\n    expect_equal(new_mode(0o022, False), 0o644)\n    expect_equal(new_mode(0o022, True), 0o755)\n\n\ndef test_private():\n    expect_equal(new_mode(0o077, False), 0o600)\n    expect_equal(new_mode(0o077, True), 0o700)\n\n\ndef test_never_adds():\n    expect_equal(new_mode(0o111, False), 0o666)\n    expect_equal(new_mode(0, True), 0o777)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`0o${(0o666 & ~umask).toString(8)} 0o${(0o777 & ~umask).toString(8)}\n`)})\n`,
          },
          `def new_mode(umask, is_dir):\n    start = 0o777 if is_dir else 0o666\n    return start & ~umask\n\n\nprint(oct(new_mode(0o${u}, False)), oct(new_mode(0o${u}, True)))\n`,
          ["Pick the starting mode first.", "& ~umask clears exactly the umask's bits."],
        );
      }
      const who = rng.pick(["owner", "group", "other"] as const);
      const action = rng.pick(["r", "w", "x"] as const);
      const shift = { owner: 6, group: 3, other: 0 }[who] + { r: 2, w: 1, x: 0 }[action];
      return program(
        `Define \`can(mode, who, action)\` that returns whether a file's mode lets \`who\`, one of \`"owner"\`, \`"group"\` and \`"other"\`, do \`action\`, one of \`"r"\`, \`"w"\` and \`"x"\`, by testing the one bit that decides it. Then print \`can(0o${mode.toString(8)}, "${who}", "${action}")\`.`,
        {
          fileName: "can.py",
          starterCode: "def can(mode, who, action):\n    return False\n",
          tests: `def test_owner():\n    expect_equal(can(0o700, "owner", "r"), True)\n    expect_equal(can(0o500, "owner", "w"), False)\n\n\ndef test_group_and_other():\n    expect_equal(can(0o750, "group", "x"), True)\n    expect_equal(can(0o750, "other", "r"), False)\n    expect_equal(can(0o001, "other", "x"), True)\n\n\ndef test_every_bit():\n    for k in range(9):\n        mode = 1 << k\n        found = [(w, a) for w in ["owner", "group", "other"] for a in "rwx" if can(mode, w, a)]\n        expect_equal(len(found), 1)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${mode & (1 << shift) ? "True" : "False"}\n`)})\n`,
        },
        `def can(mode, who, action):\n    shift = {"owner": 6, "group": 3, "other": 0}[who] + {"r": 2, "w": 1, "x": 0}[action]\n    return (mode >> shift) & 1 == 1\n\n\nprint(can(0o${mode.toString(8)}, "${who}", "${action}"))\n`,
        [
          "The owner's bits are the top three, then the group's, then everyone else's.",
          "Within each three, r is the highest bit and x the lowest.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
