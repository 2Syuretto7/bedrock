import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, number, output, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { heapPop, heapPush } from "@/lib/viz/algorithms";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from 1 to `top`, in a random order. */
const distinct = (rng: Rng, n: number, top: number) =>
  rng.shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, n);

/** A heap built by pushing the values one at a time, as the lesson does. */
function pushed(values: readonly number[]): { heap: number[]; swaps: number } {
  const heap: number[] = [];
  let swaps = 0;
  for (const v of values) swaps += heapPush(heap, v).length;
  return { heap, swaps };
}

const templates: Generator[] = [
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
  // Priority queues at work.
  quick({
    id: "ds.top-k.select",
    concept: "ds.top-k",
    slot: "topk-smallest",
    seconds: 45,
    make(rng) {
      const values = Array.from({ length: rng.int(6, 8) }, () => rng.int(1, 30));
      const k = rng.int(2, 4);
      const largest = rng.int(0, 1) === 0;
      const sorted = [...values].sort((a, b) => (largest ? b - a : a - b));
      const right = listText(sorted.slice(0, k));
      const item = output(
        lines(["import heapq", "", `print(heapq.${largest ? "nlargest" : "nsmallest"}(${k}, ${listText(values)}))`]),
        right,
        {
          explanation: `${largest ? "nlargest" : "nsmallest"} gives back the ${k} ${largest ? "largest" : "smallest"} values, ${largest ? "largest" : "smallest"} first, each copy of a repeated value counting: ${right}.`,
          hints: [
            `Sort the values in your head, ${largest ? "largest" : "smallest"} first.`,
            "Repeated values each count.",
          ],
        },
      );
      const other = [...values].sort((a, b) => (largest ? a - b : b - a)).slice(0, k);
      return {
        ...item,
        wrong: mistakes(right, [
          listText(values.slice(0, k)),
          listText(other),
          listText([...new Set(sorted)].slice(1, k + 1)),
          listText(sorted.slice(0, k).reverse()),
          listText(sorted.slice(1, k + 1)),
        ]),
      };
    },
  }),
  quick({
    id: "ds.top-k.kept",
    concept: "ds.top-k",
    slot: "topk-smallest",
    seconds: 60,
    make(rng) {
      const stream = distinct(rng, rng.int(7, 9), 40);
      const k = rng.int(2, 4);
      const root = rng.int(0, 1) === 0;
      let replaced = 0;
      for (let i = k; i < stream.length; i++)
        if (stream[i] < [...stream.slice(0, i)].sort((a, b) => a - b)[k - 1]) replaced++;
      const kth = [...stream].sort((a, b) => a - b)[k - 1];
      const value = root ? kth : replaced;
      const shown = `smallest(${k}, stream)`;
      const item = number(
        root
          ? `The lesson's \`${shown}\` reads the stream ${stream.join(", ")}. When the stream ends, which value does the root of its heap stand for, negated back?`
          : `The lesson's \`${shown}\` reads the stream ${stream.join(", ")}. How many times does \`heapreplace\` run?`,
        value,
        {
          check: root
            ? `sorted(${listText(stream)})[${k - 1}]`
            : `sum(1 for i, x in enumerate(${listText(stream)}) if i >= ${k} and x < sorted(${listText(stream)}[:i])[${k - 1}])`,
          explanation: root
            ? `The heap keeps the ${k} smallest so far, the largest of them at its root. At the end it holds the ${k} smallest of the whole stream, so the root stands for the ${k === 2 ? "second" : k === 3 ? "third" : "fourth"} smallest, ${kth}.`
            : `The first ${k} values are pushed. After that, a value replaces the root only when it is smaller than the largest of the ${k} smallest so far, which happens ${counted(replaced, "time")}.`,
          hints: root
            ? ["Which values are kept when the stream ends?", "The root is the largest of those kept."]
            : [
                "The first k values are pushed, not replaced.",
                "Compare each later value with the largest of those kept so far.",
              ],
        },
      );
      const wrongs = root
        ? [
            [...stream].sort((a, b) => a - b)[0],
            [...stream].sort((a, b) => a - b)[k],
            Math.max(...stream),
            stream[k - 1],
          ]
        : [replaced + 1, replaced - 1, stream.length - k, replaced + k];
      return { ...item, wrong: mistakes(String(value), wrongs.filter((w) => w >= 0).map(String)) };
    },
  }),
  short({
    id: "ds.top-k.merge",
    concept: "ds.top-k",
    slot: "topk-merge",
    seconds: 100,
    make(rng) {
      const pool = distinct(rng, 6, 30);
      const cut = rng.shuffle([0, 1, 2]);
      const lists: number[][] = [[], [], []];
      pool.forEach((v, i) => lists[cut[i % 3]].push(v));
      for (const xs of lists) xs.sort((a, b) => a - b);
      const order = [...pool].sort((a, b) => a - b).map((v) => lists.findIndex((xs) => xs.includes(v)));
      return output(
        lines([
          "import heapq",
          "",
          `lists = [${lists.map(listText).join(", ")}]`,
          "heap = [(xs[0], i, 0) for i, xs in enumerate(lists)]",
          "heapq.heapify(heap)",
          "order = []",
          "while heap:",
          "    value, i, j = heapq.heappop(heap)",
          "    order.append(i)",
          "    if j + 1 < len(lists[i]):",
          "        heapq.heappush(heap, (lists[i][j + 1], i, j + 1))",
          "print(order)",
        ]),
        listText(order),
        {
          explanation: `The values come out in order, ${[...pool].sort((a, b) => a - b).join(", ")}, and order records which list each came from: ${listText(order)}.`,
          hints: [
            "The pops come out in order of value.",
            "order records the list each value came from, not the value.",
          ],
        },
      );
    },
  }),
  slow({
    id: "ds.top-k.write",
    concept: "ds.top-k",
    slot: "topk-merge",
    make(rng) {
      const lists = [distinct(rng, 3, 40), distinct(rng, 2, 40), distinct(rng, 3, 40)].map((xs) =>
        xs.sort((a, b) => a - b),
      );
      const merged = lists.flat().sort((a, b) => a - b);
      return program(
        `Define \`merge_sorted(lists)\` that takes a list of sorted lists and returns one sorted list of all their items, with a heap that never holds more than one item from each list. Do not use \`sorted\`, \`list.sort\` or \`heapq.merge\`. Then print \`merge_sorted([${lists.map(listText).join(", ")}])\`.`,
        {
          fileName: "merge_lists.py",
          starterCode: "import heapq\n\n\ndef merge_sorted(lists):\n    return []\n",
          tests: `import builtins
import heapq
import random


class NoSort(list):
    def sort(self, *args, **kwargs):
        raise AssertionError("used list.sort")


def checked(lists):
    real_sorted, real_merge = builtins.sorted, heapq.merge

    def refuse(*args, **kwargs):
        raise AssertionError("used sorted or heapq.merge")

    builtins.sorted, heapq.merge = refuse, refuse
    try:
        return list(merge_sorted([NoSort(xs) for xs in lists]))
    finally:
        builtins.sorted, heapq.merge = real_sorted, real_merge


def test_small():
    expect_equal(checked([[1, 4], [2, 3]]), [1, 2, 3, 4])
    expect_equal(checked([[], [5], []]), [5])
    expect_equal(checked([]), [])
    expect_equal(checked([[2, 2], [2]]), [2, 2, 2])


def test_random():
    rng = random.Random(9)
    for _ in range(25):
        lists = [sorted(rng.randint(0, 50) for _ in range(rng.randint(0, 8))) for _ in range(rng.randint(1, 6))]
        expect_equal(checked(lists), sorted(x for xs in lists for x in xs))


def test_program():
    expect_equal(output(), ${JSON.stringify(`${listText(merged)}\n`)})
`,
        },
        `import heapq\n\n\ndef merge_sorted(lists):\n    waiting = [(xs[0], which, 0) for which, xs in enumerate(lists) if xs]\n    heapq.heapify(waiting)\n    result = []\n    while waiting:\n        value, which, at = heapq.heappop(waiting)\n        result.append(value)\n        if at + 1 < len(lists[which]):\n            heapq.heappush(waiting, (lists[which][at + 1], which, at + 1))\n    return result\n\n\nprint(merge_sorted([${lists.map(listText).join(", ")}]))\n`,
        [
          "Start the heap with the first item of each list that has one, with the list it came from.",
          "After each pop, push the next item from the same list, if there is one.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
