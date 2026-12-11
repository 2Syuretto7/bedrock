import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-heaps",
  title: "Stacks, queues and heaps",
  dek: "Three ways to keep items waiting: a stack hands back the newest, a queue the oldest, and a heap the smallest. Build each from a list or the standard library, see what each operation costs, and use a heap, a tree kept inside a list, as a priority queue and as a sort.",
  minutes: 55,
  teaches: [
    {
      id: "ds.stacks-queues",
      title:
        "Stacks and queues: last in first out and first in first out, a list as a stack, collections.deque as a queue, and what each is for, from undo and matching brackets to waiting lines",
    },
    {
      id: "ds.heaps",
      title:
        "Heaps: a list kept as a binary tree with every parent at most its children, push and pop in about log₂ n swaps, heapq, priority queues, the smallest k, and heap sort",
    },
  ],
  requires: [
    "ds.running-time",
    "ds.big-o",
    "ds.merge-sort",
    "py.list-methods",
    "dm.trees",
    "dm.rooted-trees",
    "py.call-stack",
    "py.tuples",
  ],
  revisits: ["ds.quadratic-sorts", "ex.logarithms", "py.imports", "py.comparisons", "py.while", "dm.strong-induction"],
  links: [
    {
      type: "applies",
      from: "py.call-stack",
      to: "ds.stacks-queues",
      note: "Python keeps its function calls on a stack: the call made last is the first to return, and a traceback reads the stack from the bottom up.",
    },
    {
      type: "applies",
      from: "dm.rooted-trees",
      to: "ds.heaps",
      note: "A heap is a binary tree filled level by level and stored in a list, with the children of position i at positions 2i + 1 and 2i + 2.",
    },
    {
      type: "contrasts",
      from: "ds.merge-sort",
      to: "ds.heaps",
      note: "Heap sort and merge sort both take about n log₂ n comparisons; heap sort needs no second list, while merge sort keeps equal items in order.",
    },
  ],
  tries: [
    {
      id: "hp-try-tasks",
      fileName: "tasks.py",
      code: 'import heapq\n\ntasks = []\nheapq.heappush(tasks, (3, "write the report"))\nheapq.heappush(tasks, (1, "fix the failing test"))\nheapq.heappush(tasks, (2, "review the pull request"))\nprint("waiting:", tasks)\nheapq.heappush(tasks, (0, "the server is down"))\nwhile tasks:\n    priority, task = heapq.heappop(tasks)\n    print(priority, task)\n',
    },
  ],
});
