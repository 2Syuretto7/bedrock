import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";
import { inTrees } from "./generators";

const NODE = `class Node:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right
`;

/** The search tree the bst-* questions share: these keys, inserted in this order. */
const KEYS = "[50, 30, 70, 20, 40, 60, 80, 35, 45, 65]";

/** The questions written for Trees, each served as written. */
export const questions = [
  // Binary trees.
  written({
    id: "bt-max-nodes",
    concept: "ds.binary-trees",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bt-shape",
    prompt: "What is the most nodes a binary tree of height 4 can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 31 },
    wrong: ["16", "15", "32"],
    explanation:
      "Depths 0 to 4 have room for 1, 2, 4, 8 and 16 nodes, so a tree of height 4 holds at most 31 = 2^5 − 1. 16 is the deepest level alone.",
    hints: ["How many nodes fit at each depth?", "Add up depths 0 to 4."],
    check: "sum(2 ** d for d in range(5))",
  }),
  written({
    id: "bt-min-height",
    concept: "ds.binary-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bt-shape",
    prompt: "What is the least height a binary tree of 100 nodes can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["7", "99", "10"],
    explanation:
      "Height 5 has room for at most 2^6 − 1 = 63 nodes, too few; height 6 has room for 127. So 100 nodes need height 6 at least. A path of 100 nodes has height 99, the most.",
    hints: ["A tree of height h holds at most 2^(h+1) − 1 nodes.", "Which is the first height with room for 100?"],
    check: "next(h for h in range(20) if 2 ** (h + 1) - 1 >= 100)",
  }),
  written({
    id: "bt-height-out",
    concept: "ds.binary-trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "bt-shape",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

def tall(node):
    if node is None:
        return -1
    return 1 + max(tall(node.left), tall(node.right))


def tips(node):
    if node is None:
        return 0
    if node.left is None and node.right is None:
        return 1
    return tips(node.left) + tips(node.right)


tree = Node(1, Node(2, Node(4), Node(5, Node(7), Node(8))), Node(3, None, Node(6)))
print(tall(tree), tips(tree))
`,
    },
    key: { kind: "output", expected: "3 4" },
    wrong: ["4 4", "3 3", "2 4"],
    explanation:
      "tall is the height, counting edges: the longest path, 1 to 2 to 5 to 7, has 3. tips counts the leaves, the nodes with no children: 4, 7, 8 and 6.",
    hints: ["tall gives an empty tree −1, so a single node 0.", "Which nodes have no children?"],
  }),
  written({
    id: "bt-post-out",
    concept: "ds.binary-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "bt-traverse",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

def after(node):
    if node is None:
        return []
    return after(node.left) + after(node.right) + [node.key]


tree = Node(5, Node(2, Node(1), Node(4, Node(3))), Node(7, None, Node(9)))
print(*after(tree))
`,
    },
    key: { kind: "output", expected: "1 3 4 2 9 7 5" },
    wrong: ["1 2 3 4 5 7 9", "5 2 1 4 3 7 9", "1 4 3 2 9 7 5"],
    explanation:
      "after lists both subtrees before the node: post-order. The left subtree of 5 gives 1 3 4 2, with 3 before its parent 4; the right gives 9 7; then 5 itself comes last.",
    hints: [
      "Where does the node's own key go: before, between or after its subtrees?",
      "A node comes after every key below it.",
    ],
  }),
  written({
    id: "bt-level-out",
    concept: "ds.binary-trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "bt-traverse",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import deque

${NODE}

def by_level(root):
    order = []
    queue = deque([root])
    while queue:
        node = queue.popleft()
        if node is not None:
            order.append(node.key)
            queue.append(node.left)
            queue.append(node.right)
    return order


tree = Node(5, Node(2, Node(1), Node(4, Node(3))), Node(7, None, Node(9)))
print(*by_level(tree))
`,
    },
    key: { kind: "output", expected: "5 2 7 1 4 9 3" },
    wrong: ["5 2 1 4 3 7 9", "5 2 7 1 4 3 9", "5 7 2 9 4 1 3"],
    explanation:
      "The queue hands out nodes in the order they joined it: the root, then depth 1 left to right (2, 7), then depth 2 (1, 4, 9), then depth 3 (3). 3 sits below 4, a level deeper than 9.",
    hints: ["A queue serves nodes first in, first out.", "List the tree one depth at a time, left to right."],
  }),
  written({
    id: "bt-which-order",
    concept: "ds.binary-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "bt-traverse",
    prompt:
      "A function frees the memory a tree uses, and may free a node only once both of its subtrees have been freed. In which order does it visit the nodes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "post-order", accept: ["postorder", "post order"] },
    wrong: ["pre-order", "in-order", "level order"],
    explanation:
      "Post-order handles both subtrees before the node itself, so every node below is freed first. Pre-order and level order would free a node while its children still hang below it.",
    hints: ["Must the node come before or after its subtrees?", "Which order puts a node after everything below it?"],
  }),
  written({
    id: "bt-full-leaves",
    concept: "ds.binary-trees",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "bt-shape",
    prompt:
      "In a binary tree, every node has either no children or two. It has 20 leaves. How many nodes does it have in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 39 },
    explanation:
      "Each node with two children adds one leaf to the count: a single leaf becomes two when it gains two children. Starting from one node, 19 such steps make 20 leaves, so there are 19 nodes with children and 20 without: 39.",
    hints: [
      "Start from a single node and give one leaf two children: what happens to the number of leaves?",
      "How many nodes have two children?",
    ],
    check: "2 * 20 - 1",
  }),
  written({
    id: "bt-shapes",
    concept: "ds.binary-trees",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "bt-shape",
    prompt:
      "Two binary trees have the same shape if one can be laid over the other, left children on left children and right on right. How many different shapes do binary trees of 4 nodes have?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "Let S(n) count the shapes of n nodes, with S(0) = 1 for the empty tree. A shape is a root with i nodes on its left and n − 1 − i on its right, so S(n) adds S(i) × S(n − 1 − i) over i. That gives S(1) = 1, S(2) = 2, S(3) = 5 and S(4) = 5 + 2 + 2 + 5 = 14.",
    hints: [
      "Split by how many of the other nodes go in the root's left subtree.",
      "Work up from 0 nodes, which make one shape: the empty tree.",
    ],
    check:
      "(lambda s: [s.append(sum(s[i] * s[len(s) - 1 - i] for i in range(len(s)))) for _ in range(4)] and s[4])([1])",
  }),
  written({
    id: "bt-rebuild",
    concept: "ds.binary-trees",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "bt-traverse",
    prompt:
      "A binary tree's pre-order is 6 2 1 4 3 5 8 7 9 and its in-order is 1 2 3 4 5 6 7 8 9. Which key does its post-order visit third?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Pre-order starts with the root, 6, and in-order splits the rest at it: 1 to 5 on the left, 7 to 9 on the right. The left subtree's pre-order, 2 1 4 3 5, puts 2 at its root with 1 on its left and 4 on its right, and 4 has 3 and 5 below it. Post-order begins 1, 3, 5, 4, 2: the third key is 5.",
    hints: [
      "The first key of a pre-order is the root.",
      "In the in-order, the keys before the root are its left subtree.",
      "Build the left subtree the same way, then list it in post-order.",
    ],
    check:
      "(lambda f: f(f, [6, 2, 1, 4, 3, 5, 8, 7, 9], list(range(1, 10)))[2])(lambda f, p, i: [] if not p else f(f, p[1 : i.index(p[0]) + 1], i[: i.index(p[0])]) + f(f, p[i.index(p[0]) + 1 :], i[i.index(p[0]) + 1 :]) + [p[0]])",
  }),
  written({
    id: "bt-write-size",
    concept: "ds.binary-trees",
    mode: "reasoning",
    difficulty: 1,
    slot: "bt-traverse",
    prompt:
      "Define `size_and_height(node)` that returns the pair `(size, height)` for the tree below `node`: how many nodes it has and its height, with `(0, -1)` for the empty tree. Work out both in one pass, each call using the pairs its two subtrees return. Then print `size_and_height(tree)` for the tree in the starter code.",
    question: {
      kind: "code",
      fileName: "measure.py",
      starterCode: `${NODE}

def size_and_height(node):
    return (0, -1)


tree = Node(5, Node(2, Node(1), Node(4, Node(3))), Node(7, None, Node(9)))
`,
      tests: `def test_small():
    expect_equal(size_and_height(None), (0, -1))
    expect_equal(size_and_height(Node(1)), (1, 0))
    expect_equal(size_and_height(Node(1, Node(2), Node(3))), (3, 1))


def test_lopsided():
    path = None
    for k in range(400):
        path = Node(k, path)
    expect_equal(size_and_height(path), (400, 399))
    expect_equal(size_and_height(Node(0, Node(1), path)), (402, 400))


def test_program():
    expect_equal(output(), "(7, 3)\\n")
`,
    },
    solution: `${NODE}

def size_and_height(root):
    if root is None:
        return (0, -1)
    left_size, left_height = size_and_height(root.left)
    right_size, right_height = size_and_height(root.right)
    return (left_size + right_size + 1, max(left_height, right_height) + 1)


tree = Node(5, Node(2, Node(1), Node(4, Node(3))), Node(7, None, Node(9)))
print(size_and_height(tree))
`,
    hints: [
      "An empty tree is the base case: (0, -1).",
      "A node's size is one more than its subtrees' sizes together.",
      "Its height is one more than the taller subtree's.",
    ],
  }),

  // Binary search trees.
  written({
    id: "bst-search-steps",
    concept: "ds.bst",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "bst-ops",
    prompt:
      "The keys 50, 30, 70, 20, 40, 60, 80, 35, 45 and 65 are inserted, in that order, into an empty binary search tree. How many keys does a search for 45 compare with, counting 45 itself?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["9", "3", "10"],
    explanation:
      "45 is less than 50, so the search goes left to 30; more than 30, so right to 40; more than 40, so right to 45: four keys, 50, 30, 40 and 45. Its place in the list of keys, ninth, plays no part.",
    hints: ["Build the tree one key at a time.", "Follow the path from the root to 45."],
    check: inTrees(`len(path(build(${KEYS}), 45))`),
  }),
  written({
    id: "bst-insert-parent",
    concept: "ds.bst",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bst-ops",
    prompt:
      "The keys 50, 30, 70, 20, 40, 60, 80, 35, 45 and 65 are inserted, in that order, into an empty binary search tree, and then 63. Which key becomes the parent of 63?",
    question: { kind: "number" },
    key: { kind: "number", value: 65 },
    wrong: ["60", "70", "80"],
    explanation:
      "63 goes right at 50, left at 70, right at 60, and left at 65, which has no left child, so 63 hangs there: its parent is 65, not 60, though 60 is the nearest key below it.",
    hints: ["An insertion follows the path a search would.", "Where does that path fall off the tree?"],
    check: inTrees(`path(build(${KEYS}), 63)[-1]`),
  }),
  written({
    id: "bst-successor",
    concept: "ds.bst",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bst-ops",
    prompt:
      "The keys 50, 30, 70, 20, 40, 60, 80, 35, 45 and 65 are inserted, in that order, into an empty binary search tree. Then 50 is deleted, taking its in-order successor's key, as the lesson's deletion does. Which key is at the root afterwards?",
    question: { kind: "number" },
    key: { kind: "number", value: 60 },
    wrong: ["70", "65", "80"],
    explanation:
      "50 has two children, so it takes the smallest key in its right subtree: go right to 70, then left as far as possible, to 60. 60 moves up to the root, and its own right child, 65, takes its old place.",
    hints: ["The successor is the smallest key larger than 50.", "Go right once, then left as far as you can."],
    check: inTrees(`delete(build(${KEYS}), 50).key`),
  }),
  written({
    id: "bst-broken",
    concept: "ds.bst",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "bst-ops",
    prompt: "This tree is meant to be a binary search tree, but one key breaks the rule. Which?",
    question: {
      kind: "number",
      code: "tree = Node(40, Node(20, Node(10), Node(30, None, Node(45))), Node(60, Node(50), Node(70)))\n",
    },
    key: { kind: "number", value: 45 },
    wrong: ["30", "50", "20"],
    explanation:
      "45 is larger than its parent, 30, as a right child should be, but it lies in the left subtree of 40, where every key must be less than 40. Its in-order, 10 20 30 45 40 50 60 70, is not sorted.",
    hints: [
      "The rule is about whole subtrees, not just a node and its parent.",
      "List the keys as an in-order walk meets them, and look for one out of place.",
    ],
    check: "(lambda xs: next(a for a, b in zip(xs, xs[1:]) if a > b))([10, 20, 30, 45, 40, 50, 60, 70])",
  }),
  written({
    id: "bst-pre-out",
    concept: "ds.bst",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "bst-shape",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

def put(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = put(node.left, key)
    else:
        node.right = put(node.right, key)
    return node


def first(node):
    if node is None:
        return []
    return [node.key] + first(node.left) + first(node.right)


root = None
for key in [41, 20, 65, 11, 29, 50, 91, 32, 72, 99]:
    root = put(root, key)
print(*first(root))
`,
    },
    key: { kind: "output", expected: "41 20 11 29 32 65 50 91 72 99" },
    wrong: ["11 20 29 32 41 50 65 72 91 99", "41 20 65 11 29 50 91 32 72 99", "11 32 29 20 50 72 99 91 65 41"],
    explanation:
      "first lists a node before its subtrees: pre-order. The root is 41, its left subtree 20 with 11 and 29 below, and 32 below 29 on its right; then the right subtree 65, with 50 on its left and 91 on its right, which has 72 and 99 below it.",
    hints: ["Build the tree one key at a time.", "first lists each node, then its left subtree, then its right."],
  }),
  written({
    id: "bst-sorted-height",
    concept: "ds.bst",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bst-shape",
    prompt:
      "The keys 1, 2, 3, …, 15 are inserted, in increasing order, into an empty binary search tree. What is its height?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    wrong: ["3", "15", "4"],
    explanation:
      "Each key is larger than every key before it, so it goes right at every node and hangs below the last: the tree is a path of 15 nodes and 14 edges. The same keys could make a tree of height 3.",
    hints: ["Where does 2 go? And 3?", "Height counts edges on the longest path."],
    check: inTrees("height(build(range(1, 16)))"),
  }),
  written({
    id: "bst-in-order",
    concept: "ds.bst",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "bst-ops",
    prompt: "Which way of visiting every node of a binary search tree meets its keys in increasing order?",
    question: { kind: "word" },
    key: { kind: "word", expected: "in-order", accept: ["inorder", "in order"] },
    wrong: ["pre-order", "post-order", "level order"],
    explanation:
      "In-order visits the left subtree, then the node, then the right subtree: the smaller keys, then the key, then the larger ones, at every node.",
    hints: ["Smaller keys are on the left, larger on the right.", "Where should the node come, among its subtrees?"],
  }),
  written({
    id: "bst-range-visits",
    concept: "ds.bst",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bst-ops",
    prompt:
      "The search tree `root` holds the keys 50, 30, 70, 20, 40, 60, 80, 35, 45 and 65, inserted in that order, and `count_range(root, 33, 62)` returns 5. How many nodes does that call read the key of?",
    question: {
      kind: "number",
      code: `def count_range(node, lo, hi):
    if node is None:
        return 0
    if node.key < lo:
        return count_range(node.right, lo, hi)
    if node.key > hi:
        return count_range(node.left, lo, hi)
    return 1 + count_range(node.left, lo, hi) + count_range(node.right, lo, hi)
`,
    },
    key: { kind: "number", value: 8 },
    explanation:
      "It reads 50, which is in range, and goes both ways. On the left, 30 is too small, so it goes right only, to 40, then 35 and 45. On the right, 70 is too large, so it goes left only, to 60, then right to 65, too large, whose left is empty. That is 50, 30, 40, 35, 45, 70, 60 and 65: eight nodes, and it never reads 20 or 80.",
    hints: [
      "A key below the range sends the call right only, and one above it left only.",
      "Trace the calls from the root and list the keys read.",
    ],
    check: inTrees(
      `(lambda seen: (lambda f: (f(f, build(${KEYS})), len(seen))[1])(lambda f, t: None if t is None else (seen.append(t.key), f(f, t.right) if t.key < 33 else f(f, t.left) if t.key > 62 else (f(f, t.left), f(f, t.right)))))([])`,
    ),
  }),
  written({
    id: "bst-delete-twice",
    concept: "ds.bst",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bst-ops",
    prompt:
      "The keys 50, 30, 70, 20, 40, 60, 80, 35, 45 and 65 are inserted, in that order, into an empty binary search tree. Then 50 is deleted, and then whatever key is at the root is deleted too, each time using the in-order successor, as the lesson does. Which key is at the root at the end?",
    question: { kind: "number" },
    key: { kind: "number", value: 65 },
    explanation:
      "Deleting 50 brings up its successor, 60, and 60's right child, 65, takes 60's old place as the left child of 70. Deleting 60 then brings up its successor: right to 70, then left to 65, which has no left child. So 65 ends at the root.",
    hints: ["Delete one key at a time and redraw the tree.", "After the first deletion, what is the left child of 70?"],
    check: inTrees(`(lambda t: delete(t, t.key))(delete(build(${KEYS}), 50)).key`),
  }),
  written({
    id: "bst-total-comparisons",
    concept: "ds.bst",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bst-shape",
    prompt:
      "The keys 50, 30, 70, 20, 40, 60, 80, 35, 45 and 65 are inserted, in that order, into an empty binary search tree. Each of the ten keys is then searched for once. How many comparisons with keys do the ten searches make in all, counting the comparison that finds each key?",
    question: { kind: "number" },
    key: { kind: "number", value: 29 },
    explanation:
      "A search for a key at depth d compares it with d + 1 keys. The root is at depth 0, 30 and 70 at depth 1, 20, 40, 60 and 80 at depth 2, and 35, 45 and 65 at depth 3: 1 + 2 × 2 + 4 × 3 + 3 × 4 = 29.",
    hints: ["How many keys does a search for a key at depth d compare with?", "Count the keys at each depth."],
    check: inTrees(`sum(len(path(build(${KEYS}), k)) for k in ${KEYS})`),
  }),
  written({
    id: "bst-write-floor",
    concept: "ds.bst",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "bst-ops",
    prompt:
      "Define `floor_key(root, x)` that returns the largest key in the search tree that is at most `x`, or `None` if every key is larger, following one path down from the root. Then print `floor_key(root, 47)` and `floor_key(root, 10)` on one line, for the tree in the starter code.",
    question: {
      kind: "code",
      fileName: "floor.py",
      starterCode: `${NODE}

def add(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = add(node.left, key)
    elif key > node.key:
        node.right = add(node.right, key)
    return node


def floor_key(root, x):
    return None


root = None
for key in [50, 30, 70, 20, 40, 60, 80, 35, 45, 65]:
    root = add(root, key)
`,
      tests: `import time


def test_examples():
    small = None
    for key in [50, 30, 70, 20, 40, 60, 80]:
        small = add(small, key)
    expect_equal(floor_key(small, 55), 50)
    expect_equal(floor_key(small, 30), 30)
    expect_equal(floor_key(small, 19), None)
    expect_equal(floor_key(small, 99), 80)
    expect_equal(floor_key(None, 5), None)


def test_follows_one_path():
    keys = list(range(0, 200_000, 2))

    def balanced(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return Node(keys[mid], balanced(lo, mid - 1), balanced(mid + 1, hi))

    big = balanced(0, len(keys) - 1)
    start = time.perf_counter()
    for x in range(1, 4001, 2):
        expect_equal(floor_key(big, x), x - 1)
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: follow one path down")


def test_program():
    expect_equal(output(), "45 None\\n")
`,
    },
    solution: `${NODE}

def add(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = add(node.left, key)
    elif key > node.key:
        node.right = add(node.right, key)
    return node


def floor_key(root, x):
    best = None
    here = root
    while here is not None:
        if here.key == x:
            return x
        if here.key < x:
            best = here.key
            here = here.right
        else:
            here = here.left
    return best


root = None
for key in [50, 30, 70, 20, 40, 60, 80, 35, 45, 65]:
    root = add(root, key)
print(floor_key(root, 47), floor_key(root, 10))
`,
    hints: [
      "A key at most x is a candidate; anything larger is not.",
      "After a candidate, a better one can only be to its right; after a key too large, look left.",
      "Remember the best candidate met on the way down.",
    ],
  }),

  // Balanced trees.
  written({
    id: "bal-rotate-out",
    concept: "ds.balanced-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "bal-rotate",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

def lift(y):
    x = y.left
    y.left = x.right
    x.right = y
    return x


def first(node):
    if node is None:
        return []
    return [node.key] + first(node.left) + first(node.right)


tree = Node(5, Node(3, Node(2), Node(4)), Node(8))
print(*first(lift(tree)))
`,
    },
    key: { kind: "output", expected: "3 2 5 4 8" },
    wrong: ["5 3 2 4 8", "3 2 4 5 8", "3 2 5 8"],
    explanation:
      "lift is a right rotation: 3 rises to the root with 2 still on its left, 5 becomes its right child, and 4, once 3's right child, moves across to be 5's left. Pre-order gives 3 2 5 4 8; the in-order, 2 3 4 5 8, is unchanged.",
    hints: ["Which node becomes the root?", "Where does 3's old right child, 4, end up?"],
  }),
  written({
    id: "bal-which-rotation",
    concept: "ds.balanced-trees",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "bal-rotate",
    prompt:
      "The keys 3, 2 and 1 are inserted, in that order, into an AVL tree. After 1 goes in, 3 is out of balance: its left subtree has height 1 and its right is empty. Which rotation at 3 puts it right?",
    question: { kind: "word" },
    key: { kind: "word", expected: "right", accept: ["right rotation", "a right rotation", "rotate right"] },
    wrong: ["left", "left then right", "none"],
    explanation:
      "The tree leans left in a straight line, 3 to 2 to 1. A right rotation at 3 lifts 2 to the root with 1 on its left and 3 on its right: height 1, balanced. A double rotation is for a zig-zag, which this is not.",
    hints: ["Which way does the tree lean?", "Which rotation lifts the left child?"],
  }),
  written({
    id: "bal-zigzag-root",
    concept: "ds.balanced-trees",
    mode: "fluency",
    difficulty: 1,
    seconds: 75,
    slot: "bal-rotate",
    prompt:
      "The keys 50, 20, 70, 10, 30 and 25 are inserted, in that order, into an AVL tree. Inserting 25 puts 50 out of balance, and two rotations put it right. Which key is at the root afterwards?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    wrong: ["20", "50", "25"],
    explanation:
      "25 goes left at 50, right at 20 and left at 30, so 50's left subtree, rooted at 20, is two levels taller than its right, and leans right inside it: a zig-zag. A left rotation at 20 lifts 30, then a right rotation at 50 lifts 30 again, to the root, with 20 (over 10 and 25) on its left and 50 (over 70) on its right.",
    hints: [
      "Which way does the path down to 25 bend at 50, and which way at 20?",
      "A zig-zag needs two rotations, which bring the middle key of the three to the top.",
    ],
    check: inTrees("avl([50, 20, 70, 10, 30, 25])[0].key"),
  }),
  written({
    id: "bal-avl-root",
    concept: "ds.balanced-trees",
    mode: "fluency",
    difficulty: 1,
    seconds: 90,
    slot: "bal-rotate",
    prompt:
      "The keys 1, 2, 3, …, 10 are inserted, in increasing order, into an AVL tree, rotating at the lowest node out of balance after each. Which key is at the root at the end?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "1", "6"],
    explanation:
      "After 3 a rotation lifts 2 to the root, and after 6 another lifts 4 there. The other rotations, after 5, 7, 9 and 10, happen lower down, so 4 stays: the root is not the middle key, 5, but the tree's height is 3, as small as 10 keys allow.",
    hints: ["Insert the keys one at a time, rebalancing as you go.", "Which rotations happen at the root itself?"],
    check: inTrees("avl(range(1, 11))[0].key"),
  }),
  written({
    id: "bal-avl-min",
    concept: "ds.balanced-trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "bal-height",
    prompt: "What is the fewest nodes an AVL tree of height 7 can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 54 },
    wrong: ["255", "53", "33"],
    explanation:
      "N(h) = N(h − 1) + N(h − 2) + 1 runs 1, 2, 4, 7, 12, 20, 33, 54 for heights 0 to 7. 255 is the most nodes height 7 allows, 53 forgets the root, and 33 is height 6.",
    hints: ["Use N(h) = N(h − 1) + N(h − 2) + 1.", "Start from N(0) = 1 and N(1) = 2."],
    check: inTrees("fewest(7)"),
  }),
  written({
    id: "bal-tallest",
    concept: "ds.balanced-trees",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "bal-height",
    prompt: "What is the greatest height an AVL tree of 30 nodes can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "29", "9"],
    explanation:
      "Height 5 needs at least 20 nodes and height 6 at least 33. 30 nodes are enough for height 5 but not 6, so 5 is the most. 4 is the least height 30 nodes allow, and 9 is 2 log₂ 30 rounded down, a looser bound.",
    hints: ["List the fewest nodes each height needs.", "Which is the last height needing 30 or fewer?"],
    check: inTrees("max(h for h in range(40) if fewest(h) <= 30)"),
  }),
  written({
    id: "bal-rotations",
    concept: "ds.balanced-trees",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "bal-rotate",
    prompt:
      "The keys 1, 2, 3, 4, 5, 6 and 7 are inserted, in that order, into an AVL tree, each upset put right at the lowest node out of balance. How many single rotations happen in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Each upset here leans one way in a straight line, so one rotation fixes it. Inserting 3 upsets 1, inserting 5 upsets 3, inserting 6 upsets the root, 2, and inserting 7 upsets 5: four rotations. 4 makes no upset. The tree ends perfectly balanced, with 4 at the root.",
    hints: [
      "Insert the keys one at a time, checking the heights on the path back up.",
      "After which insertions is some node's balance off by 2?",
    ],
    check: inTrees("avl(range(1, 8))[1]"),
  }),
  written({
    id: "bal-million",
    concept: "ds.balanced-trees",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "bal-height",
    prompt: "What is the greatest height an AVL tree of 1,000,000 keys can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 27 },
    explanation:
      "The fewest nodes N(h) run like the Fibonacci numbers less 1: N(h) = F(h + 3) − 1. N(27) = 832,039, which fits in a million, and N(28) = 1,346,268, which does not. So the height is at most 27, against 19 for the most compact tree and 999,999 for a path.",
    hints: [
      "Work out N(h) = N(h − 1) + N(h − 2) + 1 until it passes a million.",
      "Compare N(h) + 1 with the Fibonacci numbers.",
    ],
    check: inTrees("max(h for h in range(60) if fewest(h) <= 10 ** 6)"),
  }),
  written({
    id: "bal-write-check",
    concept: "ds.balanced-trees",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "bal-height",
    prompt:
      "Define `is_avl(root)` that returns `True` if, at every node of the tree, the heights of the two subtrees differ by at most 1, and `False` otherwise, visiting each node once: have a helper return a subtree's height, or `None` as soon as some node in it is out of balance. Then print `is_avl(tall)` and `is_avl(bent)` on one line, for the trees in the starter code.",
    question: {
      kind: "code",
      fileName: "avl_check.py",
      starterCode: `${NODE}

def is_avl(root):
    return True


tall = Node(5, Node(3, Node(2, Node(1)), Node(4)), Node(7, Node(6)))
bent = Node(8, Node(4, Node(2, Node(1, Node(0))), Node(6)), Node(12, Node(10, Node(9)), Node(14)))
`,
      tests: `def test_small():
    expect_equal(is_avl(None), True)
    expect_equal(is_avl(Node(1)), True)
    expect_equal(is_avl(Node(2, Node(1), Node(3))), True)
    expect_equal(is_avl(Node(3, Node(2, Node(1)))), False)


def test_out_of_balance_below_the_root():
    lower = Node(10, Node(5, Node(3, Node(1))), Node(15, Node(12), Node(20, None, Node(25))))
    expect_equal(is_avl(lower), False)


def test_thinnest_trees():
    def thin(h):
        if h < 0:
            return None
        if h == 0:
            return Node(0)
        return Node(0, thin(h - 1), thin(h - 2))

    expect_equal(is_avl(thin(9)), True)
    path = None
    for k in range(5):
        path = Node(k, path)
    expect_equal(is_avl(path), False)


def test_program():
    expect_equal(output(), "True False\\n")
`,
    },
    solution: `${NODE}

def checked_height(sub):
    if sub is None:
        return -1
    lh = checked_height(sub.left)
    rh = checked_height(sub.right)
    if lh is None or rh is None or abs(lh - rh) > 1:
        return None
    return 1 + max(lh, rh)


def is_avl(root):
    return checked_height(root) is not None


tall = Node(5, Node(3, Node(2, Node(1)), Node(4)), Node(7, Node(6)))
bent = Node(8, Node(4, Node(2, Node(1, Node(0))), Node(6)), Node(12, Node(10, Node(9)), Node(14)))
print(is_avl(tall), is_avl(bent))
`,
    hints: [
      "Comparing heights only at the root is not enough: every node must pass.",
      "Let the helper return None for a subtree that fails, and pass that up.",
      "An empty tree has height -1 and is balanced.",
    ],
  }),
  written({
    id: "bal-prove",
    concept: "ds.balanced-trees",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "bal-prove",
    ...proof(
      "The lesson showed that the fewest nodes an AVL tree of height $h$ can have obey $N(0) = 1$, $N(1) = 2$ and $N(h) = N(h-1) + N(h-2) + 1$ for $h \\ge 2$. Prove that $N(h) \\ge 2^{h/2}$ for every $h \\ge 0$, and deduce that an AVL tree of $n$ keys has height at most $2 \\log_2 n$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide: "Checks both base cases, h = 0 (1 ≥ 1) and h = 1 (2 ≥ √2), since the step reaches back two heights.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "justified",
            guide:
              "For h ≥ 2, uses the recurrence and that N(h − 1) ≥ N(h − 2) (or simply that N(h − 1) and 1 are positive) to get N(h) > 2N(h − 2), then the hypothesis for h − 2 to reach 2 · 2^((h−2)/2) = 2^(h/2).",
            concepts: ["dm.strong-induction", "seq.recurrence"],
          },
          {
            criterion: "conclusion",
            guide:
              "Deduces the height bound: a tree of height h and n keys has n ≥ N(h) ≥ 2^(h/2), so taking log₂, which keeps the order, h/2 ≤ log₂ n and h ≤ 2 log₂ n.",
            concepts: ["ds.balanced-trees", "ex.logarithms"],
          },
        ],
        solution: [
          "By strong induction on $h$. For $h = 0$, $N(0) = 1 = 2^0$; for $h = 1$, $N(1) = 2 \\ge 2^{1/2}$.",
          "For $h \\ge 2$, suppose $N(k) \\ge 2^{k/2}$ for every $k < h$. The sequence never falls: $N(1) > N(0)$, and $N(k) = N(k-1) + N(k-2) + 1 > N(k-1)$ for $k \\ge 2$. So $N(h-1) \\ge N(h-2)$.",
          "Then $N(h) = N(h-1) + N(h-2) + 1 > N(h-2) + N(h-2) = 2N(h-2) \\ge 2 \\cdot 2^{(h-2)/2} = 2^{h/2}$.",
          "So $N(h) \\ge 2^{h/2}$ for every $h \\ge 0$.",
          "An AVL tree of height $h$ with $n$ keys has $n \\ge N(h) \\ge 2^{h/2}$. Since $\\log_2$ is increasing, $\\log_2 n \\ge h/2$, so $h \\le 2 \\log_2 n$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Strong induction on h. N(0) = 1 ≥ 2^0 = 1 and N(1) = 2 ≥ 2^0.5 ≈ 1.41.",
              "For h ≥ 2: N(h) = N(h−1) + N(h−2) + 1. The recurrence makes N increasing, so N(h−1) ≥ N(h−2), and N(h) > 2N(h−2).",
              "By the hypothesis for h − 2, 2N(h−2) ≥ 2 · 2^((h−2)/2) = 2^(h/2). So N(h) ≥ 2^(h/2).",
              "A tree of height h and n keys has n ≥ N(h) ≥ 2^(h/2), so log₂ n ≥ h/2 and h ≤ 2 log₂ n.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, but one base case left out",
            answer: [
              "Induction. N(0) = 1 = 2^0.",
              "For h ≥ 2, N(h) = N(h−1) + N(h−2) + 1 > 2N(h−2) ≥ 2 · 2^((h−2)/2) = 2^(h/2), since N(h−1) ≥ N(h−2).",
              "So n ≥ 2^(h/2) and h ≤ 2 log₂ n.",
            ].join("\n"),
            scores: { cases: 1, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes what it should prove",
            answer: [
              "An AVL tree is balanced, so its height is about log₂ n, which is less than 2 log₂ n.",
              "So N(h) ≥ 2^(h/2).",
            ].join("\n"),
            scores: { cases: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "the step stated the wrong way round",
            answer: [
              "N(0) = 1 and N(1) = 2 both satisfy it.",
              "For h ≥ 2, N(h) = N(h−1) + N(h−2) + 1 ≤ 2N(h−1) + 1, and by induction that is at least 2^(h/2).",
              "So h ≤ 2 log₂ n.",
            ].join("\n"),
            scores: { cases: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "The step reaches back two heights, so check two base cases.",
          "Bound N(h) below by twice N(h − 2).",
          "Then take log₂ of n ≥ 2^(h/2).",
        ],
      },
    ),
  }),
];
