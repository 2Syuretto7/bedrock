import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { listText } from "@/lib/viz/collections";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** n different whole numbers from 1 to `top`, in a random order. */
const distinct = (rng: Rng, n: number, top: number) =>
  rng.shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, n);

/** A binary tree for a question: a key and its two subtrees. */
export type Tree = { key: number; left: Tree | null; right: Tree | null };

/** Python that builds search trees and measures them, for checking answers in real Python. */
export const TREES_PY = `class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right


def add(t, k):
    if t is None:
        return Node(k)
    if k < t.key:
        t.left = add(t.left, k)
    elif k > t.key:
        t.right = add(t.right, k)
    return t


def build(keys):
    t = None
    for k in keys:
        t = add(t, k)
    return t


def path(t, k):
    seen = []
    while t is not None:
        seen.append(t.key)
        if k == t.key:
            break
        t = t.left if k < t.key else t.right
    return seen


def delete(t, k):
    if t is None:
        return None
    if k < t.key:
        t.left = delete(t.left, k)
    elif k > t.key:
        t.right = delete(t.right, k)
    elif t.left is None:
        return t.right
    elif t.right is None:
        return t.left
    else:
        s = t.right
        while s.left is not None:
            s = s.left
        t.key = s.key
        t.right = delete(t.right, s.key)
    return t


def height(t):
    return -1 if t is None else 1 + max(height(t.left), height(t.right))


def leaves(t):
    if t is None:
        return 0
    return 1 if t.left is None and t.right is None else leaves(t.left) + leaves(t.right)


def order(t, how):
    if t is None:
        return []
    left, right = order(t.left, how), order(t.right, how)
    return {"pre": [t.key] + left + right, "in": left + [t.key] + right, "post": left + right + [t.key]}[how]


def fewest(h):
    a, b = 1, 2
    for _ in range(h):
        a, b = b, a + b + 1
    return a


def avl(keys):
    count = [0]

    def h(t):
        return -1 if t is None else t.h

    def fix(t):
        t.h = 1 + max(h(t.left), h(t.right))
        return t

    def right(y):
        count[0] += 1
        x = y.left
        y.left, x.right = x.right, y
        fix(y)
        return fix(x)

    def left(x):
        count[0] += 1
        y = x.right
        x.right, y.left = y.left, x
        fix(x)
        return fix(y)

    def put(t, k):
        if t is None:
            t = Node(k)
            t.h = 0
            return t
        if k < t.key:
            t.left = put(t.left, k)
        else:
            t.right = put(t.right, k)
        fix(t)
        if h(t.left) - h(t.right) > 1:
            if k > t.left.key:
                t.left = left(t.left)
            return right(t)
        if h(t.right) - h(t.left) > 1:
            if k < t.right.key:
                t.right = right(t.right)
            return left(t)
        return t

    t = None
    for k in keys:
        t = put(t, k)
    return t, count[0]
`;

/** A Python expression worked out with the helpers above. */
export const inTrees = (expression: string) =>
  `(lambda ns: (exec(${JSON.stringify(TREES_PY)}, ns), eval(${JSON.stringify(expression)}, ns))[1])({})`;

/** The search tree the keys make, inserted in order into an empty tree, ignoring repeats. */
export function searchTree(keys: readonly number[]): Tree | null {
  const put = (t: Tree | null, k: number): Tree => {
    if (!t) return { key: k, left: null, right: null };
    if (k < t.key) t.left = put(t.left, k);
    else if (k > t.key) t.right = put(t.right, k);
    return t;
  };
  let root: Tree | null = null;
  for (const k of keys) root = put(root, k);
  return root;
}

/** A tree of a random shape holding the keys, in pre-order as given. */
function randomShape(rng: Rng, keys: readonly number[]): Tree | null {
  if (keys.length === 0) return null;
  const left = rng.int(0, keys.length - 1);
  return {
    key: keys[0],
    left: randomShape(rng, keys.slice(1, 1 + left)),
    right: randomShape(rng, keys.slice(1 + left)),
  };
}

const pre = (t: Tree | null): number[] => (t ? [t.key, ...pre(t.left), ...pre(t.right)] : []);
const inOrder = (t: Tree | null): number[] => (t ? [...inOrder(t.left), t.key, ...inOrder(t.right)] : []);
const post = (t: Tree | null): number[] => (t ? [...post(t.left), ...post(t.right), t.key] : []);
const height = (t: Tree | null): number => (t ? 1 + Math.max(height(t.left), height(t.right)) : -1);
const leafCount = (t: Tree | null): number =>
  !t ? 0 : !t.left && !t.right ? 1 : leafCount(t.left) + leafCount(t.right);

function levels(t: Tree | null): number[][] {
  const out: number[][] = [];
  let layer = t ? [t] : [];
  while (layer.length > 0) {
    out.push(layer.map((n) => n.key));
    layer = layer.flatMap((n) => [n.left, n.right].filter((c): c is Tree => c !== null));
  }
  return out;
}

/** The keys a search for k compares with, from the root down. */
function pathTo(t: Tree | null, k: number): number[] {
  const seen: number[] = [];
  while (t) {
    seen.push(t.key);
    if (k === t.key) break;
    t = k < t.key ? t.left : t.right;
  }
  return seen;
}

/** The tree written as Python, with the lesson's `Node(key, left=None, right=None)`. */
export function literal(t: Tree | null): string {
  if (!t) return "None";
  if (!t.left && !t.right) return `Node(${t.key})`;
  if (!t.right) return `Node(${t.key}, ${literal(t.left)})`;
  return `Node(${t.key}, ${literal(t.left)}, ${literal(t.right)})`;
}

const copy = (t: Tree | null): Tree | null => (t ? { key: t.key, left: copy(t.left), right: copy(t.right) } : null);

/** The tree after a rotation at its root: right brings the left child up, left the right child. */
function rotated(t: Tree, side: "right" | "left"): Tree {
  const y = copy(t)!;
  if (side === "right") {
    const x = y.left!;
    y.left = x.right;
    x.right = y;
    return x;
  }
  const x = y.right!;
  y.right = x.left;
  x.left = y;
  return x;
}

/** The fewest nodes an AVL tree of height h can have. */
export function fewest(h: number): number {
  let [a, b] = [1, 2];
  for (let i = 0; i < h; i++) [a, b] = [b, a + b + 1];
  return a;
}

const NODE_CLASS = [
  "class Node:",
  "    def __init__(self, key, left=None, right=None):",
  "        self.key = key",
  "        self.left = left",
  "        self.right = right",
];

const PRE_ORDER = [
  "def pre_order(node):",
  "    if node is None:",
  "        return []",
  "    return [node.key] + pre_order(node.left) + pre_order(node.right)",
];

const ADD_AND_BUILD = [
  "def add(node, key):",
  "    if node is None:",
  "        return Node(key)",
  "    if key < node.key:",
  "        node.left = add(node.left, key)",
  "    elif key > node.key:",
  "        node.right = add(node.right, key)",
  "    return node",
  "",
  "",
  "def build(keys):",
  "    root = None",
  "    for key in keys:",
  "        root = add(root, key)",
  "    return root",
];

const ORDER_NAME = { pre: "pre-order", in: "in-order", post: "post-order" } as const;

const templates: Generator[] = [
  // Binary trees.
  quick({
    id: "ds.binary-trees.order",
    concept: "ds.binary-trees",
    slot: "bt-traverse",
    seconds: 60,
    make(rng) {
      for (;;) {
        const tree = randomShape(rng, distinct(rng, rng.int(6, 7), 20));
        const h = height(tree);
        if (h < 2 || h > 4) continue;
        const how = rng.pick(["pre", "in", "post"] as const);
        const orders = { pre: pre(tree), in: inOrder(tree), post: post(tree) };
        const visit = "        seen.append(node.key)";
        const calls = ["        walk(node.left, seen)", "        walk(node.right, seen)"];
        const body = how === "pre" ? [visit, ...calls] : how === "in" ? [calls[0], visit, calls[1]] : [...calls, visit];
        const right = orders[how].join(" ");
        const item = output(
          lines([
            ...NODE_CLASS,
            "",
            "",
            "def walk(node, seen):",
            "    if node is not None:",
            ...body,
            "    return seen",
            "",
            "",
            `tree = ${literal(tree)}`,
            "print(*walk(tree, []))",
          ]),
          right,
          {
            explanation: `walk adds a node's key ${how === "pre" ? "before visiting either subtree" : how === "in" ? "between its left and right subtrees" : "after visiting both subtrees"}, so this is ${ORDER_NAME[how]}: ${right}.`,
            hints: [
              "Where does walk add the node's key: before, between or after the two calls?",
              "Work through the tree from its root, one subtree at a time.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [
            ...(["pre", "in", "post"] as const).filter((o) => o !== how).map((o) => orders[o].join(" ")),
            levels(tree).flat().join(" "),
            [...orders[how]].reverse().join(" "),
          ]),
        };
      }
    },
  }),
  quick({
    id: "ds.binary-trees.count",
    concept: "ds.binary-trees",
    slot: "bt-shape",
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["most", "least", "leaves"] as const);
      if (kind === "least") {
        const n = rng.int(20, 5000);
        const value = Math.floor(Math.log2(n));
        const item = number(
          `What is the least height a binary tree holding ${n.toLocaleString("en-IN")} nodes can have?`,
          value,
          {
            check: `next(h for h in range(64) if 2 ** (h + 1) - 1 >= ${n})`,
            explanation: `A tree of height h holds at most 2^(h+1) − 1 nodes. That is ${2 ** value - 1} for height ${value - 1}, too few, and ${2 ** (value + 1) - 1} for height ${value}, enough: so the least height is ${value}.`,
            hints: ["A tree of height h has room for at most 2^(h+1) − 1 nodes.", "Find the first height with room."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [value + 1, n - 1, value - 1, Math.ceil(n / 2)].map(String)),
        };
      }
      const h = rng.int(3, 14);
      if (kind === "most") {
        const value = 2 ** (h + 1) - 1;
        const item = number(`What is the most nodes a binary tree of height ${h} can have?`, value, {
          check: `sum(2 ** d for d in range(${h + 1}))`,
          explanation: `Depth d has room for 2^d nodes, so a tree of height ${h} holds at most 1 + 2 + ⋯ + 2^${h} = 2^${h + 1} − 1 = ${value}.`,
          hints: ["How many nodes fit at depth d?", "Add up the depths from 0 to the height."],
        });
        return { ...item, wrong: mistakes(String(value), [2 ** h, 2 ** (h + 1), 2 ** h - 1, 2 * h + 1].map(String)) };
      }
      const value = 2 ** h;
      const item = number(`What is the most leaves a binary tree of height ${h} can have?`, value, {
        check: `2 ** ${h}`,
        explanation: `Every leaf is at depth ${h} or less, and depth ${h} alone has room for 2^${h} = ${value} nodes; a full tree puts all its leaves there, and no tree has more.`,
        hints: ["Where are the leaves of the fullest tree?", "How many nodes fit at the deepest level?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [2 ** (h + 1) - 1, 2 ** (h - 1), 2 * h, 2 ** (h + 1)].map(String)),
      };
    },
  }),
  slow({
    id: "ds.binary-trees.write",
    concept: "ds.binary-trees",
    slot: "bt-traverse",
    make(rng) {
      let tree = randomShape(rng, distinct(rng, 8, 30));
      while (height(tree) < 3) tree = randomShape(rng, distinct(rng, 8, 30));
      if (rng.int(0, 1) === 0) {
        const sums = levels(tree).map((l) => l.reduce((a, b) => a + b, 0));
        return program(
          "Define `level_sums(root)` that returns a list with the sum of the keys at each depth of the tree, from the root's down, and `[]` for an empty tree. Then print `level_sums(tree)` for the tree in the starter code.",
          {
            fileName: "levels.py",
            starterCode: lines([
              ...NODE_CLASS,
              "",
              "",
              "def level_sums(root):",
              "    return []",
              "",
              "",
              `tree = ${literal(tree)}`,
            ]),
            tests: `def test_examples():
    expect_equal(level_sums(None), [])
    expect_equal(level_sums(Node(4)), [4])
    expect_equal(level_sums(Node(1, Node(2, Node(4)), Node(3, None, Node(5)))), [1, 5, 9])


def test_long_path():
    path = None
    for k in range(300):
        path = Node(1, None, path)
    expect_equal(level_sums(path), [1] * 300)


def test_program():
    expect_equal(output(), ${JSON.stringify(`${listText(sums)}\n`)})
`,
          },
          lines([
            ...NODE_CLASS,
            "",
            "",
            "def level_sums(root):",
            "    totals = []",
            "    layer = [] if root is None else [root]",
            "    while layer:",
            "        totals.append(sum(n.key for n in layer))",
            "        layer = [c for n in layer for c in (n.left, n.right) if c is not None]",
            "    return totals",
            "",
            "",
            `tree = ${literal(tree)}`,
            "print(level_sums(tree))",
          ]),
          [
            "Keep a list of the nodes at the current depth.",
            "The next depth's nodes are the children of these, left to right.",
          ],
        );
      }
      const leaves = collectLeaves(tree);
      return program(
        "Define `leaf_keys(root)` that returns a list of the keys of the tree's leaves, the nodes with no children, from left to right. Then print `leaf_keys(tree)` for the tree in the starter code.",
        {
          fileName: "leaves.py",
          starterCode: lines([
            ...NODE_CLASS,
            "",
            "",
            "def leaf_keys(root):",
            "    return []",
            "",
            "",
            `tree = ${literal(tree)}`,
          ]),
          tests: `def test_examples():
    expect_equal(leaf_keys(None), [])
    expect_equal(leaf_keys(Node(4)), [4])
    expect_equal(leaf_keys(Node(1, Node(2, Node(4), Node(6)), Node(3, None, Node(5)))), [4, 6, 5])


def test_one_sided():
    expect_equal(leaf_keys(Node(1, None, Node(2, Node(3)))), [3])


def test_program():
    expect_equal(output(), ${JSON.stringify(`${listText(leaves)}\n`)})
`,
        },
        lines([
          ...NODE_CLASS,
          "",
          "",
          "def leaf_keys(root):",
          "    if root is None:",
          "        return []",
          "    if root.left is None and root.right is None:",
          "        return [root.key]",
          "    return leaf_keys(root.left) + leaf_keys(root.right)",
          "",
          "",
          `tree = ${literal(tree)}`,
          "print(leaf_keys(tree))",
        ]),
        [
          "An empty tree has no leaves, and a single node is one.",
          "Otherwise the leaves are the left subtree's, then the right's.",
        ],
      );
    },
  }),

  // Binary search trees.
  quick({
    id: "ds.bst.path",
    concept: "ds.bst",
    slot: "bst-ops",
    seconds: 45,
    make(rng) {
      for (;;) {
        const keys = distinct(rng, 8, 99);
        const tree = searchTree(keys);
        if (height(tree) < 3) continue;
        const kind = rng.pick(["found", "missing", "parent"] as const);
        const shown = keys.join(", ");
        if (kind === "found") {
          const target = rng.pick(keys.slice(2));
          const seen = pathTo(tree, target);
          const value = seen.length;
          const item = number(
            `The keys ${shown} are inserted, in that order, into an empty binary search tree. How many keys does a search for ${target} compare with, counting ${target} itself?`,
            value,
            {
              check: inTrees(`len(path(build(${listText(keys)}), ${target}))`),
              explanation: `The search compares ${target} with ${seen.join(", ")}, going left when it is smaller and right when it is larger: ${value} keys.`,
              hints: ["Build the tree one key at a time.", `Follow the path from the root to ${target}.`],
            },
          );
          return {
            ...item,
            wrong: mistakes(
              String(value),
              [value - 1, value + 1, keys.indexOf(target) + 1, height(tree) + 1].map(String),
            ),
          };
        }
        const target = rng.int(1, 99);
        if (keys.includes(target)) continue;
        const seen = pathTo(tree, target);
        if (seen.length < 3) continue;
        if (kind === "missing") {
          const value = seen.length;
          const item = number(
            `The keys ${shown} are inserted, in that order, into an empty binary search tree. A search for ${target}, which is not there, compares it with how many keys before it falls off the tree?`,
            value,
            {
              check: inTrees(`len(path(build(${listText(keys)}), ${target}))`),
              explanation: `The search compares ${target} with ${seen.join(", ")} and then finds no child on the side it needs: ${value} keys.`,
              hints: ["Build the tree one key at a time.", `Follow the path ${target} would take from the root.`],
            },
          );
          return {
            ...item,
            wrong: mistakes(String(value), [value - 1, value + 1, keys.length, height(tree) + 1].map(String)),
          };
        }
        const parent = seen[seen.length - 1];
        const sorted = [...keys].sort((a, b) => a - b);
        const below = sorted.filter((k) => k < target).pop();
        const above = sorted.find((k) => k > target);
        const item = number(
          `The keys ${shown} are inserted, in that order, into an empty binary search tree, and then ${target}. Which key becomes the parent of ${target}?`,
          parent,
          {
            check: inTrees(`path(build(${listText(keys)}), ${target})[-1]`),
            explanation: `Inserting ${target} follows the path ${seen.join(", ")} and hangs it below ${parent}, on its ${target < parent ? "left" : "right"}, where the path falls off.`,
            hints: [
              "An insertion follows the same path a search would.",
              "The new key hangs below the last key on that path.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(
            String(parent),
            [...seen.slice(0, -1).reverse(), below, above, keys[keys.length - 1]]
              .filter((k) => k !== undefined)
              .map(String),
          ),
        };
      }
    },
  }),
  quick({
    id: "ds.bst.depth",
    concept: "ds.bst",
    slot: "bst-shape",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(7, 8);
        const keys = distinct(rng, n, 60);
        const tree = searchTree(keys);
        const h = height(tree);
        if (h < 3 || h > 5) continue;
        const shown = keys.join(", ");
        if (rng.int(0, 1) === 0) {
          const item = number(
            `The keys ${shown} are inserted, in that order, into an empty binary search tree. What is the height of the tree?`,
            h,
            {
              check: inTrees(`height(build(${listText(keys)}))`),
              explanation: `The first key, ${keys[0]}, stays the root, and each later key hangs where a search for it falls off. The longest path down is ${deepest(tree).join(", ")}: ${h} edges.`,
              hints: ["The first key inserted stays the root.", "Count edges, not nodes, on the longest path down."],
            },
          );
          return {
            ...item,
            wrong: mistakes(String(h), [h + 1, n - 1, h - 1, Math.floor(Math.log2(n))].map(String)),
          };
        }
        const value = leafCount(tree);
        const item = number(
          `The keys ${shown} are inserted, in that order, into an empty binary search tree. How many of its nodes are leaves?`,
          value,
          {
            check: inTrees(`leaves(build(${listText(keys)}))`),
            explanation: `Building the tree one key at a time, the nodes with no children are ${collectLeaves(tree).join(", ")}: ${value} leaves.`,
            hints: ["The first key inserted stays the root.", "A leaf has neither a left nor a right child."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [value + 1, value - 1, Math.ceil(n / 2), n - value].map(String)),
        };
      }
    },
  }),
  slow({
    id: "ds.bst.write",
    concept: "ds.bst",
    slot: "bst-ops",
    make(rng) {
      const keys = distinct(rng, 9, 90);
      const sorted = [...keys].sort((a, b) => a - b);
      const starter = (stub: string[]) =>
        lines([...NODE_CLASS, "", "", ...ADD_AND_BUILD, "", "", ...stub, "", "", `root = build(${listText(keys)})`]);
      if (rng.int(0, 1) === 0) {
        const k = rng.int(2, 8);
        return program(
          `Define \`kth_smallest(root, k)\` that returns the \`k\`th smallest key in the search tree, counting from 1, or \`None\` if it holds fewer than \`k\` keys. Walk the keys in order and stop as soon as you reach the \`k\`th; do not list every key first. Then print \`kth_smallest(root, ${k})\` for the tree in the starter code.`,
          {
            fileName: "kth.py",
            starterCode: starter(["def kth_smallest(root, k):", "    return None"]),
            tests: `import time


def test_examples():
    root = build([50, 30, 70, 20, 40, 60, 80])
    expect_equal([kth_smallest(root, k) for k in range(1, 8)], [20, 30, 40, 50, 60, 70, 80])
    expect_equal(kth_smallest(root, 8), None)
    expect_equal(kth_smallest(None, 1), None)


def test_stops_early():
    keys = list(range(100_000))

    def balanced(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return Node(keys[mid], balanced(lo, mid - 1), balanced(mid + 1, hi))

    big = balanced(0, len(keys) - 1)
    start = time.perf_counter()
    for _ in range(300):
        expect_equal(kth_smallest(big, 3), 2)
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: stop at the kth key")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${sorted[k - 1]}\n`)})
`,
          },
          lines([
            ...NODE_CLASS,
            "",
            "",
            ...ADD_AND_BUILD,
            "",
            "",
            "def kth_smallest(root, k):",
            "    waiting = []",
            "    here = root",
            "    while waiting or here is not None:",
            "        while here is not None:",
            "            waiting.append(here)",
            "            here = here.left",
            "        here = waiting.pop()",
            "        k -= 1",
            "        if k == 0:",
            "            return here.key",
            "        here = here.right",
            "    return None",
            "",
            "",
            `root = build(${listText(keys)})`,
            `print(kth_smallest(root, ${k}))`,
          ]),
          [
            "In-order visits the keys from smallest to largest.",
            "Count the keys as in-order meets them, and return when the count reaches k.",
            "A stack of the nodes still to visit lets the walk stop at once.",
          ],
        );
      }
      const lo = rng.int(10, 40);
      const hi = lo + rng.int(15, 35);
      const inside = sorted.filter((x) => x >= lo && x <= hi);
      return program(
        `Define \`range_keys(root, lo, hi)\` that returns a sorted list of the keys in the search tree from \`lo\` to \`hi\`, both included, never going into a subtree whose keys must all lie outside that range. Then print \`range_keys(root, ${lo}, ${hi})\` for the tree in the starter code.`,
        {
          fileName: "between.py",
          starterCode: starter(["def range_keys(root, lo, hi):", "    return []"]),
          tests: `import time


def test_examples():
    root = build([50, 30, 70, 20, 40, 60, 80, 35, 45, 65])
    expect_equal(range_keys(root, 33, 62), [35, 40, 45, 50, 60])
    expect_equal(range_keys(root, 20, 20), [20])
    expect_equal(range_keys(root, 81, 99), [])
    expect_equal(range_keys(None, 0, 9), [])


def test_skips_subtrees():
    keys = list(range(2 ** 15 - 1))

    def balanced(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return Node(keys[mid], balanced(lo, mid - 1), balanced(mid + 1, hi))

    big = balanced(0, len(keys) - 1)
    start = time.perf_counter()
    for _ in range(300):
        expect_equal(range_keys(big, 500, 503), [500, 501, 502, 503])
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: skip subtrees outside the range")


def test_program():
    expect_equal(output(), ${JSON.stringify(`${listText(inside)}\n`)})
`,
        },
        lines([
          ...NODE_CLASS,
          "",
          "",
          ...ADD_AND_BUILD,
          "",
          "",
          "def range_keys(root, lo, hi):",
          "    found = []",
          "",
          "    def visit(here):",
          "        if here is None:",
          "            return",
          "        if lo < here.key:",
          "            visit(here.left)",
          "        if lo <= here.key <= hi:",
          "            found.append(here.key)",
          "        if here.key < hi:",
          "            visit(here.right)",
          "",
          "    visit(root)",
          "    return found",
          "",
          "",
          `root = build(${listText(keys)})`,
          `print(range_keys(root, ${lo}, ${hi}))`,
        ]),
        [
          "Visit the tree in-order, so the keys come out sorted.",
          "Go left only if keys smaller than this one could still be in range, and right likewise.",
        ],
      );
    },
  }),

  // Balanced trees.
  quick({
    id: "ds.balanced-trees.avl",
    concept: "ds.balanced-trees",
    slot: "bal-height",
    seconds: 50,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const h = rng.pick([3, 5, 7, 8, 9, 11, 12]);
        const value = fewest(h);
        const item = number(`What is the fewest nodes an AVL tree of height ${h} can have?`, value, {
          check: inTrees(`fewest(${h})`),
          explanation: `N(h) = N(h − 1) + N(h − 2) + 1, from N(0) = 1 and N(1) = 2, runs ${Array.from({ length: h + 1 }, (_, i) => fewest(i)).join(", ")}: N(${h}) = ${value}.`,
          hints: [
            "The fewest nodes at height h are a root, the fewest at h − 1 and the fewest at h − 2.",
            "Start from N(0) = 1 and N(1) = 2.",
          ],
        });
        return {
          ...item,
          wrong: mistakes(
            String(value),
            [2 ** (h + 1) - 1, fewest(h - 1) + fewest(h - 2), value + 1, 2 ** h, h + 1].map(String),
          ),
        };
      }
      const n = rng.int(10, 3000);
      let value = 0;
      while (fewest(value + 1) <= n) value++;
      const item = number(
        `What is the greatest height an AVL tree holding ${n.toLocaleString("en-IN")} keys can have?`,
        value,
        {
          check: inTrees(`max(h for h in range(60) if fewest(h) <= ${n})`),
          explanation: `The fewest nodes at each height run 1, 2, 4, 7, 12, 20, …: ${fewest(value)} at height ${value} is at most ${n}, but height ${value + 1} needs ${fewest(value + 1)}. So no AVL tree of ${n} keys is taller than ${value}.`,
          hints: [
            "Find the fewest nodes each height needs.",
            "The tallest tree is the last height whose fewest is at most the number of keys.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [value + 1, Math.floor(Math.log2(n)), Math.floor(2 * Math.log2(n)), value - 1, n - 1].map(String),
        ),
      };
    },
  }),
  quick({
    id: "ds.balanced-trees.rotate",
    concept: "ds.balanced-trees",
    slot: "bal-rotate",
    seconds: 60,
    make(rng) {
      for (;;) {
        const tree = searchTree(distinct(rng, 6, 40));
        if (!tree) continue;
        const side = rng.pick(["right", "left"] as const);
        const child = side === "right" ? tree.left : tree.right;
        const inner = side === "right" ? child?.right : child?.left;
        if (!child || !inner) continue;
        const turned = rotated(tree, side);
        const right = pre(turned).join(" ");
        const lost = copy(turned)!;
        if (side === "right") lost.right!.left = null;
        else lost.left!.right = null;
        const [down, across] = side === "right" ? ["left", "right"] : ["right", "left"];
        const item = output(
          lines([
            ...NODE_CLASS,
            "",
            "",
            ...PRE_ORDER,
            "",
            "",
            "def turn(y):",
            `    x = y.${down}`,
            `    y.${down} = x.${across}`,
            `    x.${across} = y`,
            "    return x",
            "",
            "",
            `tree = ${literal(tree)}`,
            "print(*pre_order(turn(tree)))",
          ]),
          right,
          {
            explanation: `turn is a ${side} rotation at the root: ${child.key} comes up to the root, ${tree.key} becomes its ${across} child, and ${inner.key}'s subtree moves across to be ${tree.key}'s ${down} subtree. In pre-order that is ${right}.`,
            hints: ["Which child of the root does turn bring up?", `Where does that child's ${across} subtree go?`],
          },
        );
        return {
          ...item,
          wrong: mistakes(right, [pre(tree).join(" "), pre(lost).join(" "), inOrder(tree).join(" ")]),
        };
      }
    },
  }),
  slow({
    id: "ds.balanced-trees.write",
    concept: "ds.balanced-trees",
    slot: "bal-rotate",
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const keys = distinct(rng, rng.int(6, 10), 60).sort((a, b) => a - b);
        const build = (xs: number[]): Tree | null =>
          xs.length === 0
            ? null
            : {
                key: xs[Math.floor(xs.length / 2)],
                left: build(xs.slice(0, Math.floor(xs.length / 2))),
                right: build(xs.slice(Math.floor(xs.length / 2) + 1)),
              };
        return program(
          `Define \`from_sorted(keys)\` that builds a search tree of the least possible height from a sorted list: the key at index \`len(keys) // 2\` is the root, and each half is built the same way. It returns the root, or \`None\` for an empty list. Then print the pre-order of \`from_sorted(${listText(keys)})\`, with \`print(*pre_order(...))\`.`,
          {
            fileName: "balanced.py",
            starterCode: lines([
              ...NODE_CLASS,
              "",
              "",
              ...PRE_ORDER,
              "",
              "",
              "def from_sorted(keys):",
              "    return None",
            ]),
            tests: `def keys_in_order(node):
    return [] if node is None else keys_in_order(node.left) + [node.key] + keys_in_order(node.right)


def tallest(node):
    return -1 if node is None else 1 + max(tallest(node.left), tallest(node.right))


def test_small():
    expect_equal(from_sorted([]), None)
    root = from_sorted([1, 2, 3])
    expect_equal((root.key, root.left.key, root.right.key), (2, 1, 3))


def test_hundred_keys():
    keys = list(range(1, 101))
    root = from_sorted(keys)
    expect_equal(root.key, 51)
    expect_equal(keys_in_order(root), keys)
    expect_equal(tallest(root), 6)


def test_program():
    expect_equal(output(), ${JSON.stringify(`${pre(build(keys)).join(" ")}\n`)})
`,
          },
          lines([
            ...NODE_CLASS,
            "",
            "",
            ...PRE_ORDER,
            "",
            "",
            "def from_sorted(keys):",
            "    if not keys:",
            "        return None",
            "    middle = len(keys) // 2",
            "    return Node(keys[middle], from_sorted(keys[:middle]), from_sorted(keys[middle + 1 :]))",
            "",
            "",
            `print(*pre_order(from_sorted(${listText(keys)})))`,
          ]),
          [
            "The middle key is the root.",
            "The keys before it make the left subtree, built the same way, and the keys after it the right.",
          ],
        );
      }
      for (;;) {
        const tree = searchTree(distinct(rng, 7, 50));
        if (!tree?.right?.left) continue;
        return program(
          "Define `rotate_left(x)` that rotates the subtree rooted at `x` to the left: `x`'s right child becomes the root of the subtree, `x` becomes its left child, and the right child's old left subtree becomes `x`'s right subtree. It returns the new root. Then print the pre-order of `tree` after rotating it left at its root, with `print(*pre_order(...))`.",
          {
            fileName: "rotate.py",
            starterCode: lines([
              ...NODE_CLASS,
              "",
              "",
              ...PRE_ORDER,
              "",
              "",
              "def rotate_left(x):",
              "    return x",
              "",
              "",
              `tree = ${literal(tree)}`,
            ]),
            tests: `def test_path():
    root = rotate_left(Node(1, None, Node(2, None, Node(3))))
    expect_equal(pre_order(root), [2, 1, 3])


def test_middle_subtree_moves():
    root = rotate_left(Node(10, Node(5), Node(20, Node(15), Node(25))))
    expect_equal(pre_order(root), [20, 10, 5, 15, 25])
    expect_equal(root.left.right.key, 15)


def test_program():
    expect_equal(output(), ${JSON.stringify(`${pre(rotated(tree, "left")).join(" ")}\n`)})
`,
          },
          lines([
            ...NODE_CLASS,
            "",
            "",
            ...PRE_ORDER,
            "",
            "",
            "def rotate_left(top):",
            "    riser = top.right",
            "    top.right = riser.left",
            "    riser.left = top",
            "    return riser",
            "",
            "",
            `tree = ${literal(tree)}`,
            "print(*pre_order(rotate_left(tree)))",
          ]),
          [
            "Keep hold of the right child before changing anything.",
            "Two references change below the new root, and the new root is returned.",
          ],
        );
      }
    },
  }),
];

/** The keys on a longest path from the root down, the leftmost of them when several tie. */
function deepest(t: Tree | null): number[] {
  if (!t) return [];
  const [l, r] = [deepest(t.left), deepest(t.right)];
  return [t.key, ...(r.length > l.length ? r : l)];
}

/** The keys of the leaves, left to right. */
function collectLeaves(t: Tree | null): number[] {
  if (!t) return [];
  if (!t.left && !t.right) return [t.key];
  return [...collectLeaves(t.left), ...collectLeaves(t.right)];
}

export const generators = generated(templates);
