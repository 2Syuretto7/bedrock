import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-loop-control",
  title: "Stopping early: break, continue and search",
  dek: "Leave a loop the moment the answer is known, skip a pass with nothing to do, and search with a loop: is there one, which comes first, and which is best.",
  minutes: 50,
  teaches: [
    { id: "py.break-continue", title: "Leaving a loop with break, and skipping a pass with continue" },
    { id: "py.search", title: "Searching with a loop: whether any match, the first match, and the best so far" },
  ],
  requires: ["py.for", "py.range", "py.while", "py.if"],
  revisits: [
    "py.accumulator",
    "py.elif",
    "py.none",
    "py.truthiness",
    "py.membership",
    "py.string-methods",
    "py.comparisons",
    "num.primes",
    "num.divisibility",
  ],
});
