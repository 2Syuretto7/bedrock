import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const NODE = [
  "class Node:",
  "    def __init__(self, value, next=None):",
  "        self.value = value",
  "        self.next = next",
  "",
  "",
];

/** n different whole numbers from 1 to `top`, in a random order. */
const distinct = (rng: Rng, n: number, top: number) =>
  rng.shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, n);

/** The lines that build a linked list of these values, in this order. */
const build = (values: readonly number[]) => [
  "head = None",
  `for v in reversed(${listText(values)}):`,
  "    head = Node(v, head)",
];

/** The lines that print a linked list's values, from the head, as a Python list. */
const PRINT_LIST = [
  "values = []",
  "node = head",
  "while node is not None:",
  "    values.append(node.value)",
  "    node = node.next",
  "print(values)",
];

/** One change to a linked list after the node at position `at`: a new node, or the next node removed. */
type Splice = { at: number; insert: number | null };

const LETTERS = "ABCDEFGHIJKLMNOPRSTUVWY".split("");
const NAMES = ["Asha", "Ben", "Cara", "Dev", "Eli", "Farah", "Gita", "Hari", "Ira", "Jai"];

/** A string of letters and stars, a star to take an item out, never more stars than letters before it. */
function operations(rng: Rng): string {
  for (;;) {
    const letters = rng.shuffle(LETTERS).slice(0, rng.int(5, 7));
    let text = "";
    let held = 0;
    let stars = 0;
    for (const c of letters) {
      text += c;
      held++;
      if (held > 1 && stars < 3 && rng.int(0, 2) > 0) {
        text += "*";
        held--;
        stars++;
      }
    }
    if (stars >= 2) return text;
  }
}

/** What is left after a string of operations, as a stack or as a queue. */
function leftAfter(text: string, queue: boolean): string {
  const items: string[] = [];
  for (const c of text) {
    if (c !== "*") items.push(c);
    else if (queue) items.shift();
    else items.pop();
  }
  return items.join("");
}

/** A random string of balanced round brackets, `pairs` of them, and the most that are open at once. */
function brackets(rng: Rng, pairs: number): { text: string; deepest: number } {
  let text = "";
  let open = 0;
  let used = 0;
  let deepest = 0;
  while (text.length < 2 * pairs) {
    const opening = used < pairs && (open === 0 || rng.int(0, 1) === 0);
    if (opening) {
      open++;
      used++;
      deepest = Math.max(deepest, open);
      text += "(";
    } else {
      open--;
      text += ")";
    }
  }
  return { text, deepest };
}

/** The players left in turn as every kth one leaves the line. */
function leaving(players: readonly string[], k: number): string[] {
  const line = [...players];
  const order: string[] = [];
  while (line.length > 1) {
    for (let j = 0; j < k - 1; j++) line.push(line.shift()!);
    order.push(line.shift()!);
  }
  return [...order, line[0]];
}

const templates: Generator[] = [
  // Linked lists.
  quick({
    id: "ds.linked-lists.walk",
    concept: "ds.linked-lists",
    slot: "ll-nodes",
    seconds: 60,
    make(rng) {
      const values = distinct(rng, rng.int(5, 7), 40);
      if (rng.int(0, 1) === 0) {
        const k = rng.int(1, values.length - 1);
        const right = String(values[k]);
        const item = output(
          lines([
            ...NODE,
            ...build(values),
            "node = head",
            `for _ in range(${k}):`,
            "    node = node.next",
            "print(node.value)",
          ]),
          right,
          {
            explanation: `The loop builds the list in the order given, each new node going in front of the ones made after it in the reversed order. ${k === 1 ? "One step" : `${k} steps`} from the head, at position ${k}, is the node holding ${right}.`,
            hints: [
              "Building from the reversed list puts the values in their given order.",
              "Count the steps from position 0.",
            ],
          },
        );
        const backwards = [...values].reverse();
        return {
          ...item,
          wrong: mistakes(
            right,
            [values[k - 1], values[k + 1] ?? values[0], backwards[k], values[values.length - 1]].map(String),
          ),
        };
      }
      const t = rng.pick(values.slice(1, -1));
      const count = values.filter((v) => v > t).length;
      const steps = values.length;
      const right = `${count} ${steps}`;
      const item = output(
        lines([
          ...NODE,
          ...build(values),
          "count = steps = 0",
          "node = head",
          "while node is not None:",
          `    if node.value > ${t}:`,
          "        count += 1",
          "    steps += 1",
          "    node = node.next",
          "print(count, steps)",
        ]),
        right,
        {
          explanation: `The walk visits all ${steps} nodes, one step each, and ${counted(count, "value")} of them ${count === 1 ? "is" : "are"} greater than ${t}.`,
          hints: ["The loop runs once for every node.", `Which values are greater than ${t}?`],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          `${count} ${steps - 1}`,
          `${count + 1} ${steps}`,
          `${values.filter((v) => v >= t).length} ${steps}`,
          `${count} ${steps + 1}`,
        ]),
      };
    },
  }),
  quick({
    id: "ds.linked-lists.splice",
    concept: "ds.linked-lists",
    slot: "ll-cost",
    seconds: 75,
    make(rng) {
      const values = distinct(rng, 5, 9);
      const fresh = rng.int(10, 99);
      const splices: Splice[] = rng.shuffle([
        { at: rng.int(0, 3), insert: fresh },
        { at: rng.int(0, 2), insert: null },
      ]);
      const apply = (xs: number[], s: Splice, shift: number) => {
        if (s.insert === null) xs.splice(s.at + 1 + shift, 1);
        else xs.splice(s.at + 1 + shift, 0, s.insert);
      };
      const after = [...values];
      for (const s of splices) apply(after, s, 0);
      const right = listText(after);
      const code = [
        ...NODE,
        `head = ${values.reduceRight((rest, v) => (rest ? `Node(${v}, ${rest})` : `Node(${v})`), "")}`,
      ];
      for (const s of splices) {
        code.push(`node = head${".next".repeat(s.at)}`);
        code.push(s.insert === null ? "node.next = node.next.next" : `node.next = Node(${s.insert}, node.next)`);
      }
      const item = output(lines([...code, ...PRINT_LIST]), right, {
        explanation: `${splices
          .map((s) =>
            s.insert === null
              ? `node ${s.at === 0 ? "is the head" : `is the node at position ${s.at}`}, and the node after it is skipped.`
              : `node ${s.at === 0 ? "is the head" : `is the node at position ${s.at}`}, and a node holding ${s.insert} goes in after it.`,
          )
          .join(" Then ")} Walking from the head gives ${right}.`,
        hints: [
          "Each .next moves one position from the head.",
          "Do the two changes in order, on the list as it stands after the first.",
        ],
      });
      const first = [...values];
      apply(first, splices[0], 0);
      const shifted = [...values];
      for (const s of splices) apply(shifted, s, -1 >= -s.at ? -1 : 0);
      const reversed = [...values];
      for (const s of [...splices].reverse()) apply(reversed, s, 0);
      return { ...item, wrong: mistakes(right, [first, shifted, reversed, values].map(listText)) };
    },
  }),
  slow({
    id: "ds.linked-lists.write",
    concept: "ds.linked-lists",
    slot: "ll-cost",
    make(rng) {
      const values = distinct(rng, rng.int(5, 7), 50);
      const form = rng.pick(["nth", "count_above", "last_two"] as const);
      const starter = [
        ...NODE,
        ...(form === "nth"
          ? ["def nth(head, k):", "    return None", ""]
          : form === "count_above"
            ? ["def count_above(head, t):", "    return 0", ""]
            : ["def last_two(head):", "    return None", ""]),
      ].join("\n");
      const k = rng.int(0, values.length - 1);
      const t = rng.pick(values);
      const shown =
        form === "nth" ? `nth(head, ${k})` : form === "count_above" ? `count_above(head, ${t})` : "last_two(head)";
      const printed =
        form === "nth"
          ? String(values[k])
          : form === "count_above"
            ? String(values.filter((v) => v > t).length)
            : `(${values[values.length - 2]}, ${values[values.length - 1]})`;
      const prompt =
        form === "nth"
          ? "Define `nth(head, k)` that returns the value at position `k` of the linked list starting at `head`, the head being position 0, or `None` if the list is shorter than that, by walking from the head."
          : form === "count_above"
            ? "Define `count_above(head, t)` that returns how many values in the linked list starting at `head` are greater than `t`, in one walk from the head."
            : "Define `last_two(head)` that returns the last two values of the linked list starting at `head` as a tuple, in one walk, or `None` if it has fewer than two nodes.";
      const tests =
        form === "nth"
          ? `def test_positions():\n    head = Node(5, Node(8, Node(2)))\n    expect_equal([nth(head, k) for k in range(3)], [5, 8, 2])\n\n\ndef test_too_short():\n    expect_equal(nth(Node(1), 1), None)\n    expect_equal(nth(None, 0), None)\n    expect_equal(nth(Node(1, Node(2)), 5), None)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${printed}\n`)})\n`
          : form === "count_above"
            ? `def test_counts():\n    head = Node(5, Node(8, Node(2, Node(8))))\n    expect_equal(count_above(head, 4), 3)\n    expect_equal(count_above(head, 8), 0)\n    expect_equal(count_above(head, 7), 2)\n    expect_equal(count_above(None, 0), 0)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${printed}\n`)})\n`
            : `def test_pairs():\n    expect_equal(last_two(Node(5, Node(8, Node(2)))), (8, 2))\n    expect_equal(last_two(Node(1, Node(2))), (1, 2))\n\n\ndef test_too_short():\n    expect_equal(last_two(Node(1)), None)\n    expect_equal(last_two(None), None)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${printed}\n`)})\n`;
      const fn =
        form === "nth"
          ? "def nth(first, k):\n    current = first\n    for _ in range(k):\n        if current is None:\n            return None\n        current = current.next\n    return None if current is None else current.value\n"
          : form === "count_above"
            ? "def count_above(first, t):\n    total = 0\n    current = first\n    while current is not None:\n        total += current.value > t\n        current = current.next\n    return total\n"
            : "def last_two(first):\n    if first is None or first.next is None:\n        return None\n    current = first\n    while current.next.next is not None:\n        current = current.next\n    return (current.value, current.next.value)\n";
      const made = `first = None\nfor v in reversed(${listText(values)}):\n    first = Node(v, first)\n`;
      return program(
        `${prompt} Then build the list ${values.join(", ")} and print \`${shown.replace("head", "its head")}\`.`,
        { fileName: "walk.py", starterCode: starter + "\n", tests },
        `${NODE.join("\n")}\n${fn}\n\n${made}print(${shown.replace("head", "first")})\n`,
        [
          "Keep one reference, starting at the head, and move it on with its next.",
          "Check for None before reading a node's value or its next.",
        ],
      );
    },
  }),

  // Stacks and queues.
  quick({
    id: "ds.stacks-queues.ops",
    concept: "ds.stacks-queues",
    slot: "sq-queue",
    seconds: 50,
    make(rng) {
      const text = operations(rng);
      const queue = rng.int(0, 1) === 0;
      const right = leftAfter(text, queue);
      const code = queue
        ? [
            "from collections import deque",
            "",
            "line = deque()",
            `for c in "${text}":`,
            '    if c == "*":',
            "        line.popleft()",
            "    else:",
            "        line.append(c)",
            'print("".join(line))',
          ]
        : [
            "stack = []",
            `for c in "${text}":`,
            '    if c == "*":',
            "        stack.pop()",
            "    else:",
            "        stack.append(c)",
            'print("".join(stack))',
          ];
      const item = output(lines(code), right, {
        explanation: queue
          ? `Each star takes the letter at the front of the line, the oldest still waiting, which leaves ${right}.`
          : `Each star takes the letter on top of the stack, the newest still there, which leaves ${right}.`,
        hints: [
          queue ? "popleft takes the item that has waited longest." : "pop takes the item pushed most recently.",
          "Write what is held after each character.",
        ],
      });
      const other = leftAfter(text, !queue);
      return {
        ...item,
        wrong: mistakes(right, [other, text.replace(/\*/g, ""), [...right].reverse().join(""), right.slice(1)]),
      };
    },
  }),
  quick({
    id: "ds.stacks-queues.depth",
    concept: "ds.stacks-queues",
    slot: "sq-stack",
    seconds: 45,
    make(rng) {
      const { text, deepest } = brackets(rng, rng.int(4, 7));
      const item = number(
        `A program reads \`${text}\` from left to right, pushing at each \`(\` and popping at each \`)\`. What is the most items its stack holds at once?`,
        deepest,
        {
          check: `max(${JSON.stringify(text)}[:i].count("(") - ${JSON.stringify(text)}[:i].count(")") for i in range(${text.length + 1}))`,
          explanation: `The stack holds the brackets still open. Counting up at each ( and down at each ), the count peaks at ${deepest}, the deepest nesting in the text.`,
          hints: ["Keep a count: up one at (, down one at ).", "What is the highest the count reaches?"],
        },
      );
      const opens = text.length / 2;
      return { ...item, wrong: mistakes(String(deepest), [opens, deepest + 1, deepest - 1, opens - 1].map(String)) };
    },
  }),
  short({
    id: "ds.stacks-queues.sim",
    concept: "ds.stacks-queues",
    slot: "sq-queue",
    seconds: 100,
    make(rng) {
      const players = rng.shuffle(NAMES).slice(0, rng.int(5, 7));
      const k = rng.int(2, 3);
      const order = leaving(players, k);
      const last = order[order.length - 1];
      return output(
        lines([
          "from collections import deque",
          "",
          `players = deque([${players.map((p) => `"${p}"`).join(", ")}])`,
          "while len(players) > 1:",
          ...Array.from({ length: k - 1 }, () => "    players.append(players.popleft())"),
          "    players.popleft()",
          "print(players[0])",
        ]),
        last,
        {
          explanation: `Each round ${k === 2 ? "the front player goes" : "the front two players go"} to the back and the next one leaves. They leave in the order ${order.slice(0, -1).join(", ")}, and ${last} is left.`,
          hints: [
            "Write the line of players after each round.",
            `Each round, ${k - 1} ${k === 2 ? "player moves" : "players move"} to the back before one leaves.`,
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
