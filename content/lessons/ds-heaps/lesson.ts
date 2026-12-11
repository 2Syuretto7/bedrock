import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-heaps",
  title: "Heaps and priority queues",
  dek: "A stack hands back the newest item and a queue the oldest; a priority queue hands back the smallest, however the items arrive. Keep a list as a tree with every parent at most its children, push and pop in about log₂ n swaps, and put it to work: the k smallest of a stream, merging sorted lists, building a heap in linear time, and sorting.",
  minutes: 55,
  teaches: [
    {
      id: "ds.heaps",
      title:
        "Heaps: a list kept as a binary tree with every parent at most its children, push and pop in about log₂ n swaps, and heapq as a priority queue",
    },
    {
      id: "ds.top-k",
      title:
        "Priority queues at work: the k smallest of a stream with a heap of size k, merging k sorted lists, building a heap in linear time, and heap sort",
    },
  ],
  requires: [
    "ds.running-time",
    "ds.big-o",
    "ds.merge-sort",
    "ds.stacks-queues",
    "py.list-methods",
    "dm.trees",
    "dm.rooted-trees",
    "py.tuples",
  ],
  revisits: [
    "ds.quadratic-sorts",
    "ds.sort-lower-bound",
    "ds.selection",
    "ds.recursion-trees",
    "ex.logarithms",
    "py.imports",
    "py.comparisons",
    "py.while",
    "dm.strong-induction",
  ],
  links: [
    {
      type: "applies",
      from: "dm.rooted-trees",
      to: "ds.heaps",
      note: "A heap is a binary tree filled level by level and stored in a list, with the children of position i at positions 2i + 1 and 2i + 2.",
    },
    {
      type: "contrasts",
      from: "ds.merge-sort",
      to: "ds.top-k",
      note: "Heap sort and merge sort both take about n log₂ n comparisons; heap sort needs no second list, while merge sort keeps equal items in order.",
    },
    {
      type: "contrasts",
      from: "ds.selection",
      to: "ds.top-k",
      note: "Quickselect finds the k smallest of a list held whole in about n steps; a heap of size k finds them in one pass over items arriving one at a time, holding only k of them.",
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
