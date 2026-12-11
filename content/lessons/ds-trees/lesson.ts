import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-trees",
  title: "Trees",
  dek: "Give each node two references instead of one and a linked list becomes a binary tree. Walk one in four orders, then keep its keys in order, smaller to the left and larger to the right, so that a search follows one path down. How long that path is depends on the order the keys arrived in, and rotations keep it to about log₂ n whatever the order.",
  minutes: 55,
  teaches: [
    {
      id: "ds.binary-trees",
      title:
        "Binary trees: nodes with a left and a right child, depth and height, the most nodes a height allows, and visiting every node in pre-order, in-order, post-order and by level",
    },
    {
      id: "ds.bst",
      title:
        "Binary search trees: smaller keys to the left and larger to the right, search, insert and delete in time proportional to the height, and in-order giving the keys sorted",
    },
    {
      id: "ds.balanced-trees",
      title:
        "Balanced trees: how the order of insertion sets the height, rotations that keep the keys in order, and AVL trees, whose height stays within about 2 log₂ n",
    },
  ],
  requires: ["ds.linked-lists", "ds.stacks-queues", "py.recursion", "dm.trees", "ds.binary-search", "ds.big-o"],
  revisits: [
    "ds.recursion-trees",
    "ds.master-theorem",
    "ds.divide-conquer",
    "ds.hash-tables",
    "ds.heaps",
    "ds.quicksort",
    "py.classes",
    "dm.strong-induction",
    "seq.recurrence",
    "ex.logarithms",
  ],
  links: [
    {
      type: "applies",
      from: "ds.binary-search",
      to: "ds.bst",
      note: "A binary search tree is binary search frozen into a structure: each node is the middle a search compares with, and each child the half it moves to, so keys can be added without moving the rest.",
    },
    {
      type: "contrasts",
      from: "ds.heaps",
      to: "ds.bst",
      note: "A heap orders each parent before its children and finds only the smallest quickly; a search tree orders left before right and finds any key quickly.",
    },
    {
      type: "contrasts",
      from: "ds.hash-tables",
      to: "ds.bst",
      note: "A hash table finds a key in constant time on average but keeps no order; a balanced search tree takes logarithmic time and keeps its keys sorted, so it can answer the nearest key, a range, or the tenth largest.",
    },
    {
      type: "applies",
      from: "seq.recurrence",
      to: "ds.balanced-trees",
      note: "The fewest nodes an AVL tree of height h can have obeys N(h) = N(h − 1) + N(h − 2) + 1, a recurrence like Fibonacci's, which is why it grows exponentially in h.",
    },
  ],
  tries: [
    {
      id: "tr-try-random",
      fileName: "heights.py",
      code: 'import random\nimport sys\n\nsys.setrecursionlimit(10_000)\n\n\ndef insert(tree, key):\n    if tree is None:\n        return [key, None, None]\n    side = 1 if key < tree[0] else 2\n    tree[side] = insert(tree[side], key)\n    return tree\n\n\ndef height(tree):\n    return -1 if tree is None else 1 + max(height(tree[1]), height(tree[2]))\n\n\nfor n in [100, 1000, 4000]:\n    keys = list(range(n))\n    random.shuffle(keys)\n    tree = None\n    for k in keys:\n        tree = insert(tree, k)\n    print(n, "keys shuffled: height", height(tree), "against", n - 1, "sorted")\n',
    },
  ],
});
