import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-boundaries",
  title: "Off by one",
  dek: "Catch the commonest bug in programming, a loop or a range that stops one step too soon or too late, by counting fenceposts and checking the ends; then test a program on the edge cases where such bugs hide: nothing, one item, the boundary itself and equal values.",
  minutes: 45,
  teaches: [
    {
      id: "py.off-by-one",
      title: "Off-by-one errors: a range or a loop that stops one step too soon or too late, and counting fenceposts",
    },
    {
      id: "py.edge-cases",
      title: "Edge cases: the empty input, a single item, a value on the boundary and equal values, where bugs hide",
    },
  ],
  requires: ["py.range", "py.lists", "py.indexing", "py.program-state"],
  revisits: [
    "py.slicing",
    "py.while",
    "py.comparisons",
    "py.elif",
    "py.search",
    "py.error-types",
    "py.invariants",
    "py.list-loops",
    "py.none",
  ],
  links: [
    {
      type: "applies",
      from: "py.slicing",
      to: "py.off-by-one",
      note: "A slice stops before its stop index, as range does, so xs[a:b] holds b − a items; a slice one item short or long is the same mistake as a loop that is.",
    },
    {
      type: "applies",
      from: "py.invariants",
      to: "py.off-by-one",
      note: "An invariant says what a loop has done each time a pass starts; checked on the arrival that ends the loop, it shows whether the loop stops at the right place.",
    },
    {
      type: "applies",
      from: "py.comparisons",
      to: "py.edge-cases",
      note: "Whether a value on the boundary is in or out is decided by < against <=; testing the boundary value itself is the only way to see which one a program used.",
    },
  ],
  tries: [
    {
      id: "bd-try-ends",
      fileName: "ends.py",
      code: 'def mean(xs):\n    return sum(xs) / len(xs)\n\nfor case in [[4, 8, 6], [5], []]:\n    print(case, "->", mean(case))\n',
    },
  ],
});
