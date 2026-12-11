/**
 * What the search-tree visual shows, worked out here so that the tests can
 * hold it against real Python (tests/unit/viz-dsa.test.ts): keys inserted
 * one at a time into a binary search tree, each node's depth and its place
 * in sorted order, which set where it is drawn, and the comparisons each
 * insertion made on its way down.
 */

export type InsertOrder = "Shuffled" | "Sorted" | "Middle first";

export const INSERT_ORDERS: Record<InsertOrder, readonly number[]> = {
  Shuffled: [50, 30, 70, 20, 40, 60, 80, 35, 65],
  Sorted: [20, 30, 35, 40, 50, 60, 65, 70, 80],
  "Middle first": [50, 35, 70, 30, 40, 65, 80, 20, 60],
};

export const INSERT_ORDER_NAMES = Object.keys(INSERT_ORDERS) as InsertOrder[];

/** A node as drawn: its key, its parent's key, how deep it is, its place in sorted order, and the comparisons that placed it. */
export type PlacedNode = { key: number; parent: number | null; depth: number; rank: number; comparisons: number };

/** The tree after inserting the first `n` keys, in the order they went in. */
export function bstNodes(keys: readonly number[], n: number): PlacedNode[] {
  const left = new Map<number, number>();
  const right = new Map<number, number>();
  const placed: Omit<PlacedNode, "rank">[] = [];
  let root: number | null = null;
  for (const key of keys.slice(0, n)) {
    if (root === null) {
      root = key;
      placed.push({ key, parent: null, depth: 0, comparisons: 0 });
      continue;
    }
    let at: number = root;
    let depth = 0;
    let comparisons = 0;
    for (;;) {
      comparisons++;
      const side = key < at ? left : right;
      const next = side.get(at);
      depth++;
      if (next === undefined) {
        side.set(at, key);
        placed.push({ key, parent: at, depth, comparisons });
        break;
      }
      at = next;
    }
  }
  const sorted = placed.map((p) => p.key).sort((a, b) => a - b);
  return placed.map((p) => ({ ...p, rank: sorted.indexOf(p.key) }));
}

/** The height of the tree: the most edges on a path down from the root, -1 for no tree at all. */
export function bstHeight(nodes: readonly PlacedNode[]): number {
  return nodes.length === 0 ? -1 : Math.max(...nodes.map((x) => x.depth));
}

/** The program the visual stands for: it prints the tree's height and its keys in order. */
export function bstProgram(keys: readonly number[], n: number): string[] {
  return [
    "class Node:",
    "    def __init__(self, key):",
    "        self.key = key",
    "        self.left = self.right = None",
    "",
    "",
    "def insert(node, key):",
    "    if node is None:",
    "        return Node(key)",
    "    if key < node.key:",
    "        node.left = insert(node.left, key)",
    "    else:",
    "        node.right = insert(node.right, key)",
    "    return node",
    "",
    "",
    "def height(node):",
    "    if node is None:",
    "        return -1",
    "    return 1 + max(height(node.left), height(node.right))",
    "",
    "",
    "def in_order(node):",
    "    if node is None:",
    "        return []",
    "    return in_order(node.left) + [node.key] + in_order(node.right)",
    "",
    "",
    "root = None",
    `for key in [${keys.slice(0, n).join(", ")}]:`,
    "    root = insert(root, key)",
    "print(height(root), in_order(root))",
  ];
}
