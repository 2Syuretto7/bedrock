import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "seq-sequences",
  title: "Sequences and their rules",
  dek: "Read a sequence as a list of numbers made by a rule: a formula for the nth term, which goes straight to any term, or a rule from one term to the next, which walks there a step at a time; and find whether a number is in a sequence at all.",
  minutes: 50,
  teaches: [
    {
      id: "seq.nth-term",
      title: "A sequence and its nth term: a formula for uₙ, finding any term, and whether a number is a term",
    },
    {
      id: "seq.recurrence",
      title: "Term-to-term rules: uₙ₊₁ from uₙ and a first term, and sequences that repeat",
    },
  ],
  requires: ["alg.expressions", "fn.function", "alg.linear-equations"],
  revisits: [
    "fn.roots",
    "alg.factorise",
    "alg.inequalities",
    "fn.composition",
    "geo.unit-circle",
    "geo.radians",
    "geo.trig-graphs",
  ],
  links: [
    {
      type: "formalises",
      from: "fn.function",
      to: "seq.nth-term",
      note: "A sequence is a function whose inputs are the positions 1, 2, 3 and on: its nth term is the function's value at n.",
    },
    {
      type: "applies",
      from: "fn.composition",
      to: "seq.recurrence",
      note: "Each step of a term-to-term rule applies the same function again, so a later term is that function composed with itself, applied to the first.",
    },
    {
      type: "contrasts",
      from: "seq.nth-term",
      to: "seq.recurrence",
      note: "A formula for the nth term goes straight to any term; a term-to-term rule has to walk through every term before it.",
    },
    {
      type: "applies",
      from: "py.while",
      to: "seq.recurrence",
      note: "A loop that replaces a name by a rule applied to it makes the terms of a recurrence, one term a pass.",
    },
  ],
});
