import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-state",
  title: "The state of a program",
  dek: "Stop a program at any line, as a debugger does, and say what every name holds there, however many passes and calls it took to get there; then find the fact a loop keeps true on every pass, which shows why it gives the right answer.",
  minutes: 50,
  teaches: [
    {
      id: "py.program-state",
      title:
        "The state at a line: what every name holds when a chosen line is reached for the nth time, through loops and calls",
    },
    {
      id: "py.invariants",
      title: "A loop invariant: a fact true at the start of every pass, which shows a loop gives the right answer",
    },
  ],
  requires: ["py.tracing", "py.for", "py.while", "py.accumulator", "py.call-stack"],
  revisits: ["py.lists", "py.list-loops", "py.search", "py.dict-loops", "num.gcd", "py.scope", "py.recursion"],
  links: [
    {
      type: "formalises",
      from: "py.tracing",
      to: "py.program-state",
      note: "Tracing by hand writes down every change; the state at a line picks out one moment of that trace, as a debugger's breakpoint does.",
    },
    {
      type: "applies",
      from: "num.gcd",
      to: "py.invariants",
      note: "Each pass of Euclid's algorithm keeps the greatest common divisor of the pair the same, so the number it ends with is the gcd of the pair it started with.",
    },
    {
      type: "applies",
      from: "py.search",
      to: "py.invariants",
      note: "A search for the best so far keeps one fact true on every pass: the best holds the largest item of those already seen.",
    },
  ],
  tries: [
    {
      id: "ps-try-invariant",
      fileName: "invariant.py",
      code: 'xs = [5, 12, 3, 12, 8, 1]\nbest = xs[0]\nfor i in range(1, len(xs)):\n    print(f"pass {i}: best = {best}, largest of xs[:{i}] = {max(xs[:i])}")\n    if xs[i] > best:\n        best = xs[i]\nprint("best:", best, "largest:", max(xs))\n',
    },
  ],
});
