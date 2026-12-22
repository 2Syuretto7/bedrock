import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-summation",
  title: "Long sums",
  dek: "A loss is a sum over a billion tokens. Each addition is nearly perfect, and the total can still have no more than two good digits. Bound the error, cut it to almost nothing with four extra operations a term, and see why the same sum on two machines gives two answers.",
  minutes: 50,
  teaches: [
    {
      id: "nm.summation",
      title: "How rounding error grows along a sum, and small terms lost to a large total",
    },
    {
      id: "nm.compensated-summation",
      title: "Pairwise and Kahan summation, which keep the error small",
    },
    {
      id: "nm.reproducibility",
      title: "Why the order of a parallel sum changes its last digits",
    },
  ],
  requires: ["nm.rounding", "nm.cancellation", "nm.ieee754", "dm.induction"],
  revisits: [
    "py.float-comparison",
    "conc.races",
    "prob.clt",
    "stats.running-mean",
    "info.entropy-rate",
    "nm.log-sum-exp",
  ],
  links: [
    {
      type: "formalises",
      from: "num.laws",
      to: "nm.reproducibility",
      note: "On paper a sum may be added in any order. In floats each order rounds differently, so the law holds only up to the last digits.",
    },
    {
      type: "applies",
      from: "prob.clt",
      to: "nm.summation",
      note: "Rounding errors fall about as often up as down, so n of them together grow like the square root of n and not like n.",
    },
  ],
  tries: [
    {
      id: "sm-try-orders",
      fileName: "workers.py",
      code: 'import math\n\n# A million terms, some large and some small.\nterms = [math.sin(i) * 10 ** (i % 7) for i in range(1, 1_000_001)]\n\n\ndef in_a_row(numbers):\n    running = 0.0\n    for number in numbers:\n        running += number\n    return running\n\n\ndef by_workers(numbers, workers):\n    # Each worker adds its own share in a row, then the shares are added in a row.\n    size = len(numbers) // workers\n    shares = [in_a_row(numbers[i * size : (i + 1) * size]) for i in range(workers)]\n    return in_a_row(shares)\n\n\nfor workers in (1, 2, 4, 8, 16):\n    print(workers, by_workers(terms, workers))\nprint("correctly rounded:", math.fsum(terms))\n',
    },
  ],
});
