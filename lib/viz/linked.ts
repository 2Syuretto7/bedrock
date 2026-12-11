/**
 * What the linked-list visual shows, worked out here so that the tests can
 * hold it against real Python (tests/unit/viz-dsa.test.ts): the nodes of a
 * linked list in the places they were made, where each one's `next`
 * points, and the names the program has for them, after every pass of the
 * loop that reverses the list or inserts a value in order.
 */

export type ListOperation = "Reverse" | "Insert 5" | "Insert 1" | "Insert 9";

export const LIST_OPERATIONS: ListOperation[] = ["Reverse", "Insert 5", "Insert 1", "Insert 9"];

/** The list the visual starts from, in order. */
export const START_VALUES = [2, 4, 7, 8] as const;

/** One moment of the program: every node's value and next, by the place it was made, the head, and the names in use. */
export type ListFrame = {
  values: number[];
  next: (number | null)[];
  head: number | null;
  names: Record<string, number | null>;
  /** The line of the program just run, counted from 0. */
  line: number;
  note: string;
};

const NODE_CLASS = [
  "class Node:",
  "    def __init__(self, value, next=None):",
  "        self.value = value",
  "        self.next = next",
  "",
  "",
  "head = Node(2, Node(4, Node(7, Node(8))))",
];

const REVERSE = [
  "prev = None",
  "node = head",
  "while node is not None:",
  "    after = node.next",
  "    node.next = prev",
  "    prev = node",
  "    node = after",
  "head = prev",
];

const insertLines = (v: number) => [
  `new = Node(${v})`,
  `if head is None or head.value >= ${v}:`,
  "    new.next = head",
  "    head = new",
  "else:",
  "    node = head",
  `    while node.next is not None and node.next.value < ${v}:`,
  "        node = node.next",
  "    new.next = node.next",
  "    node.next = new",
];

const PRINT = [
  "",
  "values = []",
  "node = head",
  "while node is not None:",
  "    values.append(node.value)",
  "    node = node.next",
  "print(values)",
];

/** The whole program the visual stands for, which prints the list from its head when it is done. */
export function listProgram(op: ListOperation): string[] {
  const body = op === "Reverse" ? REVERSE : insertLines(Number(op.split(" ")[1]));
  return [...NODE_CLASS, ...body, ...PRINT];
}

/** The values from the head, following each next, as Python's print shows the list it builds. */
export function fromHead(frame: Pick<ListFrame, "values" | "next" | "head">): number[] {
  const out: number[] = [];
  for (let at = frame.head; at !== null && out.length <= frame.values.length; at = frame.next[at])
    out.push(frame.values[at]);
  return out;
}

/** Every moment of the operation worth showing, from the list as built to the list when done. */
export function listFrames(op: ListOperation): ListFrame[] {
  const values: number[] = [...START_VALUES];
  const next: (number | null)[] = values.map((_, i) => (i + 1 < values.length ? i + 1 : null));
  let head: number | null = 0;
  const start = NODE_CLASS.length;
  const frames: ListFrame[] = [];
  const snap = (names: Record<string, number | null>, line: number, note: string) =>
    frames.push({ values: [...values], next: [...next], head, names: { ...names }, line: start + line, note });

  snap({}, -1, "The list as built: head names the node holding 2, and each node's next names the one after it.");
  if (op === "Reverse") {
    let prev: number | null = null;
    let node: number | null = head;
    snap({ prev, node }, 1, "prev starts as None and node at the head.");
    let pass = 0;
    while (node !== null) {
      const after: number | null = next[node];
      next[node] = prev;
      prev = node;
      node = after;
      pass++;
      snap(
        { prev, node, after },
        6,
        `Pass ${pass}: after saves the rest of the list, the node holding ${values[prev]} now points back to ${next[prev] === null ? "None" : `the node holding ${values[next[prev]!]}`}, and prev and node move on one.`,
      );
    }
    head = prev;
    snap(
      { prev, node },
      7,
      "node is None, so every next has been turned round; head becomes prev, the node that was last.",
    );
    return frames;
  }

  const v = Number(op.split(" ")[1]);
  values.push(v);
  next.push(null);
  const fresh = values.length - 1;
  snap({ new: fresh }, 0, `A new node holding ${v} is made, pointing nowhere yet; the list is unchanged.`);
  if (head === null || values[head] >= v) {
    next[fresh] = head;
    head = fresh;
    snap(
      { new: fresh },
      3,
      `${v} belongs before the head, so the new node points at the old head and becomes the head: no node had to move.`,
    );
    return frames;
  }
  let node: number = head;
  snap(
    { new: fresh, node },
    5,
    `${v} goes after the head, so node starts at the head and walks until the next value is not less than ${v}.`,
  );
  while (next[node] !== null && values[next[node]!] < v) {
    node = next[node]!;
    snap(
      { new: fresh, node },
      7,
      `The next value is less than ${v}, so node moves on to the node holding ${values[node]}.`,
    );
  }
  next[fresh] = next[node];
  snap(
    { new: fresh, node },
    8,
    `The new node points at what follows node: ${next[fresh] === null ? "None, as it goes at the end" : `the node holding ${values[next[fresh]!]}`}.`,
  );
  next[node] = fresh;
  snap({ new: fresh, node }, 9, `node points at the new node. Two references changed, and no node moved.`);
  return frames;
}
