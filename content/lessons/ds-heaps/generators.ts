import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { heapPop, heapPush } from "@/lib/viz/algorithms";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from 1 to `top`, in a random order. */
const distinct = (rng: Rng, n: number, top: number) =>
  rng.shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, n);

const LETTERS = "ABCDEFGHIJKLMNOPRSTUVWY".split("");
const NAMES = ["Asha", "Ben", "Cara", "Dev", "Eli", "Farah", "Gita", "Hari", "Ira", "Jai"];

/** A heap built by pushing the values one at a time, as the lesson does. */
function pushed(values: readonly number[]): { heap: number[]; swaps: number } {
  const heap: number[] = [];
  let swaps = 0;
  for (const v of values) swaps += heapPush(heap, v).length;
  return { heap, swaps };
}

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

  // Heaps.
  quick({
    id: "ds.heaps.push",
    concept: "ds.heaps",
    slot: "hp-ops",
    seconds: 60,
    make(rng) {
      const values = distinct(rng, rng.int(5, 6), 30);
      const { heap } = pushed(values);
      const item = output(
        lines(["import heapq", "", "h = []", `for v in ${listText(values)}:`, "    heapq.heappush(h, v)", "print(h)"]),
        listText(heap),
        {
          explanation: `Each value goes in at the end and swaps up while its parent is larger. The pushes leave ${listText(heap)}: a heap, not a sorted list.`,
          hints: [
            "Push one value at a time and write the list after each.",
            "The parent of position i is (i − 1) // 2.",
          ],
        },
      );
      const sorted = [...values].sort((p, q) => p - q);
      const once: number[] = [];
      for (const v of values) {
        once.push(v);
        const i = once.length - 1;
        const p = (i - 1) >> 1;
        if (i > 0 && once[p] > once[i]) [once[p], once[i]] = [once[i], once[p]];
      }
      return {
        ...item,
        wrong: mistakes(
          listText(heap),
          [sorted, values, once].map((w) => listText(w)),
        ),
      };
    },
  }),
  quick({
    id: "ds.heaps.parent",
    concept: "ds.heaps",
    slot: "hp-shape",
    seconds: 45,
    make(rng) {
      const i = rng.int(5, 60);
      const kind = rng.pick(["parent", "left", "right", "level"] as const);
      const value = {
        parent: (i - 1) >> 1,
        left: 2 * i + 1,
        right: 2 * i + 2,
        level: Math.floor(Math.log2(i + 1)),
      }[kind];
      const prompt = {
        parent: `In a heap kept in a list, which position is the parent of position ${i}?`,
        left: `In a heap kept in a list, which position is the first child of position ${i}?`,
        right: `In a heap kept in a list, which position is the second child of position ${i}?`,
        level: `In a heap kept in a list, the root at position 0 is on level 0, its children on level 1, and so on. On which level is position ${i}?`,
      }[kind];
      const check = {
        parent: `(${i} - 1) // 2`,
        left: `2 * ${i} + 1`,
        right: `2 * ${i} + 2`,
        level: `(${i} + 1).bit_length() - 1`,
      }[kind];
      const explanation = {
        parent: `The parent of position i is (i − 1) // 2, so (${i} − 1) // 2 = ${value}. Check: the children of ${value} are ${2 * value + 1} and ${2 * value + 2}.`,
        left: `The children of position i are 2i + 1 and 2i + 2, so the first child of ${i} is ${value}, whose parent is (${value} − 1) // 2 = ${i}.`,
        right: `The children of position i are 2i + 1 and 2i + 2, so the second child of ${i} is ${value}, whose parent is (${value} − 1) // 2 = ${i}.`,
        level: `Level d holds positions ${"2^d − 1"} to 2^(d + 1) − 2, so level ${value} runs from ${2 ** value - 1} to ${2 ** (value + 1) - 2}, which takes in ${i}.`,
      }[kind];
      const item = number(prompt, value, {
        check,
        explanation,
        hints:
          kind === "level"
            ? ["How many positions do levels 0, 1, 2 and so on hold?", "Level d starts at position 2^d − 1."]
            : ["The children of position i are 2i + 1 and 2i + 2.", "Check your answer by going back the other way."],
      });
      const wrong = {
        parent: [i >> 1, (i + 1) >> 1, i - 1, 2 * i + 1],
        left: [2 * i, 2 * i + 2, (i - 1) >> 1, 2 * i - 1],
        right: [2 * i + 1, 2 * i + 3, 2 * i, (i - 1) >> 1],
        level: [value + 1, value - 1, Math.ceil(Math.log2(i + 1)), i >> 1],
      }[kind];
      return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
    },
  }),
  short({
    id: "ds.heaps.pop",
    concept: "ds.heaps",
    slot: "hp-ops",
    seconds: 100,
    make(rng) {
      const { heap } = pushed(distinct(rng, rng.int(6, 8), 40));
      const h = [...heap];
      const first = h[h.length - 1];
      const a = heapPop(h);
      const afterFirst = listText(h);
      const second = h[h.length - 1];
      const b = heapPop(h);
      const words = (moved: number, swaps: number) =>
        swaps === 0
          ? `moves ${moved} to the root, where it stays`
          : `moves ${moved} to the root and swaps it down ${swaps === 1 ? "once" : `${swaps} times`}`;
      return output(
        lines([
          "import heapq",
          "",
          `h = ${listText(heap)}`,
          "a = heapq.heappop(h)",
          "b = heapq.heappop(h)",
          "print(a, b, h)",
        ]),
        `${a.top} ${b.top} ${listText(h)}`,
        {
          explanation: `The first pop takes ${a.top} and ${words(first, a.swaps.length)}, leaving ${afterFirst}. The second takes ${b.top} and ${words(second, b.swaps.length)}, leaving ${listText(h)}.`,
          hints: [
            "A pop takes the root and moves the last item into its place.",
            "That item swaps with its smaller child while it is larger.",
          ],
        },
      );
    },
  }),
  slow({
    id: "ds.heaps.write",
    concept: "ds.heaps",
    slot: "hp-ops",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const values = distinct(rng, rng.int(6, 9), 40);
        const { swaps } = pushed(values);
        return program(
          `Define \`swaps_to_build(xs)\` that pushes the items of \`xs\` one at a time into an empty heap, by hand as in the lesson, without \`heapq\`, and returns how many swaps the pushes make in all. Then print \`swaps_to_build(${listText(values)})\`.`,
          {
            fileName: "build.py",
            starterCode: "def swaps_to_build(xs):\n    return 0\n",
            tests: `def test_examples():\n    expect_equal(swaps_to_build([]), 0)\n    expect_equal(swaps_to_build([1, 2, 3]), 0)\n    expect_equal(swaps_to_build([3, 2, 1]), 2)\n    expect_equal(swaps_to_build([5, 4, 3, 2, 1]), 6)\n\n\ndef test_longest():\n    expect_equal(swaps_to_build(list(range(1023, 0, -1))), 8194)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${swaps}\n`)})\n`,
          },
          `def swaps_to_build(xs):\n    h = []\n    made = 0\n    for x in xs:\n        h.append(x)\n        i = len(h) - 1\n        while i > 0 and h[(i - 1) // 2] > h[i]:\n            up = (i - 1) // 2\n            h[up], h[i] = h[i], h[up]\n            i = up\n            made += 1\n    return made\n\n\nprint(swaps_to_build(${listText(values)}))\n`,
          ["Write a push that adds at the end and swaps up past larger parents.", "Count each swap as it is made."],
        );
      }
      const largest = rng.int(0, 1) === 0;
      const name = largest ? "is_max_heap" : "is_heap";
      const values = distinct(rng, rng.int(6, 9), 40).map((v) => (largest ? -v : v));
      const { heap } = pushed(values);
      const shown = (largest ? heap.map((v) => -v) : heap).slice();
      const broken = rng.int(0, 1) === 0;
      if (broken) {
        const i = rng.int(1, shown.length - 1);
        const p = (i - 1) >> 1;
        [shown[p], shown[i]] = [shown[i], shown[p]];
      }
      const ok = shown.every((v, i) => i === 0 || (largest ? shown[(i - 1) >> 1] >= v : shown[(i - 1) >> 1] <= v));
      const order = largest ? ">=" : "<=";
      return program(
        `Define \`${name}(h)\` that returns whether the list \`h\` is a heap whose every item is ${largest ? "at least" : "at most"} its children, at positions \`2 * i + 1\` and \`2 * i + 2\`, so that the ${largest ? "largest" : "smallest"} item is at the root. Then print \`${name}(${listText(shown)})\`.`,
        {
          fileName: "check_heap.py",
          starterCode: `def ${name}(h):\n    return True\n`,
          tests: `def test_examples():\n    expect_equal(${name}([]), True)\n    expect_equal(${name}([4]), True)\n    expect_equal(${name}(${largest ? "[9, 5, 8, 1, 4, 7]" : "[1, 5, 2, 9, 6, 3]"}), True)\n    expect_equal(${name}(${largest ? "[9, 5, 8, 6]" : "[1, 5, 2, 4]"}), False)\n    expect_equal(${name}(${largest ? "[5, 9]" : "[9, 5]"}), False)\n    expect_equal(${name}([2, 2, 2]), True)\n\n\ndef test_last_child():\n    expect_equal(${name}(${largest ? "[9, 8, 7, 6, 5, 4, 10]" : "[1, 2, 3, 4, 5, 6, 0]"}), False)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${ok ? "True" : "False"}\n`)})\n`,
        },
        `def ${name}(h):\n    return all(h[(i - 1) // 2] ${order} h[i] for i in range(1, len(h)))\n\n\nprint(${name}(${listText(shown)}))\n`,
        [
          "Compare every item but the root with its parent, at (i - 1) // 2.",
          "One item out of place is enough to make it not a heap.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
