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
    slot: "proc-status",
    seconds: 40,
    make(rng) {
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
    slot: "proc-status",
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
    slot: "proc-status",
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
      const kind = rng.pick(["descendants", "ancestors"] as const);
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
    },
  }),

  // Signals.
  quick({
    id: "sys.signals.status",
    concept: "sys.signals",
    slot: "proc-signals",
    seconds: 40,
    make(rng) {
      const { name, n } = rng.pick(SIGNALS);
      const value = 128 + n;
      const command = rng.pick(["./train", "python3 job.py", "./server", "make test", "./simulate", "sleep 600"]);
      const item = number(
        `\`${command}\` is killed by \`${name}\`, signal ${n}. What exit status does the shell then show in \`$?\`?`,
        value,
        {
          check: `128 + __import__("signal").${name}.value`,
          explanation: `A shell shows a process killed by signal n as 128 + n, so signal ${n} gives ${value}.`,
          hints: ["A death by signal is shown as 128 plus the signal's number.", `${name} is ${n}.`],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n, 128, 256 - n, 127 + n].map(String)) };
    },
  }),
  quick({
    id: "sys.signals.name",
    concept: "sys.signals",
    slot: "proc-signals",
    seconds: 40,
    make(rng) {
      const { name, n } = rng.pick(SIGNALS);
      const command = rng.pick(["./train", "python3 job.py", "./server", "make test", "./simulate"]);
      const item = word(`After \`${command}\`, \`echo $?\` prints ${128 + n}. Which signal ended it?`, name, {
        accept: [name.slice(3), `signal ${n}`],
        check: `__import__("signal").Signals(${128 + n} - 128).name`,
        explanation: `A status above 128 means a death by signal: ${128 + n} − 128 = ${n}, which is ${name}.`,
        hints: ["Take 128 away.", "Which signal has that number?"],
      });
      return { ...item, wrong: rng.shuffle(SIGNALS.filter((s) => s.n !== n).map((s) => s.name)).slice(0, 3) };
    },
  }),
  short({
    id: "sys.signals.trap",
    concept: "sys.signals",
    slot: "proc-handlers",
    seconds: 75,
    make(rng) {
      const sig = rng.pick([
        { name: "TERM", n: 15 },
        { name: "HUP", n: 1 },
        { name: "USR1", n: 10 },
      ]);
      const k = rng.int(2, 9);
      const kind = rng.pick(["handler", "ignore", "default"] as const);
      const inner =
        kind === "handler"
          ? `trap "echo bye; exit ${k}" ${sig.name}; kill -${sig.name} $$; echo never`
          : kind === "ignore"
            ? `trap "" ${sig.name}; kill -${sig.name} $$; echo here; exit ${k}`
            : `kill -${sig.name} $$; echo never; exit ${k}`;
      const answer = kind === "handler" ? `bye\n${k}` : kind === "ignore" ? `here\n${k}` : String(128 + sig.n);
      return shell(lines([`sh -c '${inner}'`, "echo $?"]), answer, {
        explanation:
          kind === "handler"
            ? `The inner shell's trap is its handler for SIG${sig.name}: it prints bye and exits with ${k} itself, so echo never is never reached, and the outer shell shows ${k}.`
            : kind === "ignore"
              ? `An empty trap ignores SIG${sig.name}, so the signal changes nothing: the inner shell prints here and exits with ${k}.`
              : `With no trap, SIG${sig.name}, signal ${sig.n}, has its default action and ends the inner shell at once, so nothing more is printed, and the outer shell shows 128 + ${sig.n} = ${128 + sig.n}.`,
        hints: ["Is there a trap for the signal, and what does it do?", "A death by signal n shows as 128 + n."],
      });
    },
  }),
  slow({
    id: "sys.signals.write",
    concept: "sys.signals",
    slot: "proc-signals",
    make(rng) {
      if (rng.pick([true, false])) {
        const handlers: Record<number, string> = {};
        for (const n of rng.shuffle([1, 2, 15]).slice(0, 2)) handlers[n] = rng.pick(["catch", "ignore"]);
        const sent = Array.from({ length: rng.int(4, 6) }, () => rng.pick([1, 2, 2, 15, 15, 9, 13]));
        let result: number | null = null;
        let caught = 0;
        for (const n of sent) {
          const action = n === 9 ? undefined : handlers[n];
          if (action === "catch") caught += 1;
          else if (action !== "ignore") {
            result = 128 + n;
            break;
          }
        }
        const answer = result ?? caught;
        return program(
          `A process has handlers for some signals: \`handlers\` maps a signal's number to \`"catch"\` or \`"ignore"\`, and a signal not in it gets its default action, which ends the process. SIGKILL, 9, can be neither caught nor ignored. Define \`outcome(handlers, signals)\`, which takes the signals sent, in order, and returns the \`$?\` a shell would show if one ends the process, 128 plus its number, or else the number of signals caught. Then print \`outcome(${pyDict(handlers)}, ${JSON.stringify(sent).replace(/,/g, ", ")})\`.`,
          {
            fileName: "outcome.py",
            starterCode: "def outcome(handlers, signals):\n    return 0\n",
            tests: `def test_caught():\n    expect_equal(outcome({2: "catch"}, [2, 2]), 2)\n\n\ndef test_ignored():\n    expect_equal(outcome({2: "ignore"}, [2, 2, 2]), 0)\n\n\ndef test_default_ends():\n    expect_equal(outcome({}, [15, 2]), 143)\n\n\ndef test_kill():\n    expect_equal(outcome({9: "catch"}, [9]), 137)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${answer}\n`)})\n`,
          },
          `def outcome(handlers, signals):\n    caught = 0\n    for sig in signals:\n        action = None if sig == 9 else handlers.get(sig)\n        if action == "catch":\n            caught += 1\n        elif action != "ignore":\n            return 128 + sig\n    return caught\n\n\nprint(outcome(${pyDict(handlers)}, ${JSON.stringify(sent).replace(/,/g, ", ")}))\n`,
          ["Look up each signal's handler; 9 never has one.", "The first signal with no handler ends everything."],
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
];

export const generators = generated(templates);
