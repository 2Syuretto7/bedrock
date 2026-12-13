/**
 * The code review visual of Software design and code review: a pull request
 * that adds top-k accuracy to an evaluation, read in three passes,
 * correctness, then design, then style. Each pass marks the lines it
 * comments on, and the correctness pass runs the change on cases its own
 * test missed. What those runs print is checked against real Python in
 * tests/unit/viz-design.test.ts.
 */

export const PASSES = ["correctness", "design", "style"] as const;
export type Pass = (typeof PASSES)[number];

/** The change under review: the new function, then the test that came with it. */
export const CHANGE = [
  "def top_k_accuracy(logits, labels, k=5):",
  "    hits = 0",
  "    for row, label in zip(logits, labels):",
  "        best = sorted(range(len(row)), key=lambda i: row[i])[:k]",
  "        if label in best:",
  "            hits += 1",
  "    return hits / len(labels)",
  "",
  "",
  "def test_top_k_accuracy():",
  "    assert top_k_accuracy([[0.1, 0.2, 0.7]], [2], k=3) == 1.0",
];

/** Each pass's comments: the line, counted from 1, how much it matters, and what it says. */
export const COMMENTS: Record<Pass, { line: number; weight: string; text: string }[]> = {
  correctness: [
    {
      line: 4,
      weight: "blocking",
      text: "sorted is ascending, so this keeps the k lowest scores, not the highest. reverse=True?",
    },
    {
      line: 3,
      weight: "blocking",
      text: "zip stops at the shorter list, so a row or label that is missing is skipped without a word. strict=True?",
    },
    { line: 7, weight: "question", text: "What should an empty batch give? As written it raises ZeroDivisionError." },
    {
      line: 11,
      weight: "blocking",
      text: "With k=3 and three classes every label is a hit, so this test passes whatever the function does. k=1, and a case that misses?",
    },
  ],
  design: [
    {
      line: 1,
      weight: "suggestion",
      text: "metrics.py already has accuracy(); could this be top-k there, as accuracy(logits, labels, k=1), rather than a second function?",
    },
    {
      line: 4,
      weight: "suggestion",
      text: "Sorting a whole row to keep k of it: heapq.nlargest(k, range(len(row)), key=row.__getitem__) says what it means.",
    },
  ],
  style: [
    { line: 4, weight: "nit", text: "best holds indices, not scores: top_indices?" },
    {
      line: 1,
      weight: "nit",
      text: "A docstring saying what logits and labels hold, and that k counts classes, would help the next caller.",
    },
  ],
};

/** Calls the correctness pass tries, and what each prints, or the last line of its error. */
export const MISSED: { call: string; prints: string; should: string }[] = [
  {
    call: "top_k_accuracy([[0.1, 0.7, 0.2], [0.5, 0.3, 0.2]], [1, 0], k=1)",
    prints: "0.0",
    should: "1.0",
  },
  { call: "top_k_accuracy([[0.1, 0.7, 0.2]], [1, 0], k=1)", prints: "0.0", should: "an error: two labels, one row" },
  { call: "top_k_accuracy([], [])", prints: "ZeroDivisionError: division by zero", should: "a clear answer or error" },
  { call: "top_k_accuracy([[0.1, 0.2, 0.7]], [2], k=3)", prints: "1.0", should: "1.0, which the test checks" },
];

/** Why the passes come in this order. */
export const WHY: Record<Pass, string> = {
  correctness:
    "First: does it do what it says? The change's own test passed, yet every run here is wrong but the last, which is the test. Nothing below matters until these are answered.",
  design:
    "Second, once it is right: does it fit the codebase, and is it the simplest thing that works? A design comment can change most of the lines.",
  style:
    "Last, and lightly: names and docstrings, marked nit so the author knows they do not block. A style comment on a line the first pass rewrites is wasted.",
};
