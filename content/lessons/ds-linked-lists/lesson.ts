import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-linked-lists",
  title: "Linked lists, stacks and queues",
  dek: "Python's list keeps its items side by side, so reading any position is one step but adding at the front moves them all. A linked list keeps each item with a reference to the next, which turns those costs round. Then two ways to keep items waiting: a stack hands back the newest and a queue the oldest, built from a list, a linked list, collections.deque, or two stacks.",
  minutes: 50,
  teaches: [
    {
      id: "ds.linked-lists",
      title:
        "Linked lists: nodes holding an item and a reference to the next, walking from the head, adding and removing after a node in one step, reversing in place, two pointers, and why reaching position i takes i steps",
    },
    {
      id: "ds.stacks-queues",
      title:
        "Stacks and queues: last in first out and first in first out, a list or a linked list as a stack, collections.deque as a queue, a queue from two stacks, and what each is for, from undo and matching brackets to waiting lines",
    },
  ],
  requires: ["py.classes", "py.none", "py.lists", "py.list-methods", "py.call-stack", "ds.big-o", "ds.amortised"],
  revisits: ["ds.running-time", "ds.binary-search", "py.aliasing", "py.while", "py.tuples", "py.imports"],
  links: [
    {
      type: "contrasts",
      from: "py.lists",
      to: "ds.linked-lists",
      note: "A Python list keeps its references side by side, so reading position i is one step and adding at the front moves every item; a linked list is the other way round.",
    },
    {
      type: "applies",
      from: "py.call-stack",
      to: "ds.stacks-queues",
      note: "Python keeps its function calls on a stack: the call made last is the first to return, and a traceback reads the stack from the bottom up.",
    },
    {
      type: "applies",
      from: "ds.amortised",
      to: "ds.stacks-queues",
      note: "A queue made of two stacks moves each item from one stack to the other at most once, so its operations cost O(1) amortised, though a single leave can move every item.",
    },
  ],
  tries: [
    {
      id: "ll-try-front",
      fileName: "front.py",
      code: 'import time\nfrom collections import deque\n\nfor n in [4_000, 8_000, 16_000]:\n    xs = []\n    start = time.perf_counter()\n    for i in range(n):\n        xs.insert(0, i)\n    middle = time.perf_counter()\n    line = deque()\n    for i in range(n):\n        line.appendleft(i)\n    end = time.perf_counter()\n    print(n, f"list {middle - start:.4f}s", f"deque {end - middle:.4f}s")\n',
    },
  ],
});
