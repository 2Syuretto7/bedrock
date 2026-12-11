import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ds-dp-tables",
  title: "Dynamic programming in two dimensions",
  dek: "Two sequences at once, or a list of items and a weight limit, need a subproblem for every pair: a table with rows and columns. Edit distance, the longest common subsequence and the knapsack of whole items are all filled row by row. The table holds more than the answer's size: walked back from its last cell, it gives the edits, the subsequence or the items themselves, and when only the size is wanted, two rows are enough.",
  minutes: 55,
  teaches: [
    {
      id: "ds.dp-tables",
      title:
        "Two-dimensional tables: edit distance, the longest common subsequence and the knapsack of whole items, a cell for each pair of prefixes or each item and weight, filled row by row in time and space proportional to the cells",
    },
    {
      id: "ds.dp-reconstruction",
      title:
        "Reconstructing the best answer by walking back from the last cell through the choice each cell took, and saving space by keeping only one or two rows when only the value is wanted",
    },
  ],
  requires: ["ds.dp", "ds.dp-sequences", "py.nested", "py.comprehensions", "py.strings", "ds.big-o"],
  revisits: ["ds.greedy", "ds.exchange-argument", "py.aliasing", "ds.topological-sort", "dm.strong-induction"],
  links: [
    {
      type: "applies",
      from: "ds.dp-sequences",
      to: "ds.dp-tables",
      note: "A table for two sequences is the one-dimensional recipe with a subproblem for each pair of prefixes instead of each prefix.",
    },
    {
      type: "contrasts",
      from: "ds.greedy",
      to: "ds.dp-tables",
      note: "Value per kilogram is right for a knapsack that takes fractions and wrong for whole items; the whole-item knapsack needs a table over items and weights.",
    },
    {
      type: "applies",
      from: "ds.dp-tables",
      to: "ds.dp-reconstruction",
      note: "Every cell records which choice made it best, so the table can be read backwards into the edits, the subsequence or the items.",
    },
  ],
  tries: [
    {
      id: "dt-try-diff",
      fileName: "diff.py",
      code: 'old = ["import math", "", "def area(r):", "    return 3.14 * r * r", "", "print(area(2))"]\nnew = ["import math", "", "def area(r):", "    return math.pi * r ** 2", "", "print(area(2))", "print(area(3))"]\n\n# common[i][j]: the longest common subsequence of old[i:] and new[j:]\ncommon = [[0] * (len(new) + 1) for _ in range(len(old) + 1)]\nfor i in range(len(old) - 1, -1, -1):\n    for j in range(len(new) - 1, -1, -1):\n        if old[i] == new[j]:\n            common[i][j] = 1 + common[i + 1][j + 1]\n        else:\n            common[i][j] = max(common[i + 1][j], common[i][j + 1])\n\ni = j = 0\nwhile i < len(old) or j < len(new):\n    if i < len(old) and j < len(new) and old[i] == new[j]:\n        print("  " + old[i])\n        i, j = i + 1, j + 1\n    elif j < len(new) and (i == len(old) or common[i][j + 1] >= common[i + 1][j]):\n        print("+ " + new[j])\n        j += 1\n    else:\n        print("- " + old[i])\n        i += 1\n',
    },
  ],
});
