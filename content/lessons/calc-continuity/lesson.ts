import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "calc-continuity",
  title: "The ε–δ definition and continuity",
  dek: "“As close as you like” made exact: for every ε there is a δ, and proving a limit means finding one. Then continuity, where a function's value is its limit, the three ways it fails, and the two theorems that make a continuous function on a closed interval behave: the intermediate value theorem, with bisection, which pins a root down by halving, and the extreme value theorem, which promises a greatest and a least value.",
  minutes: 60,
  teaches: [
    {
      id: "calc.epsilon-delta",
      title: "The ε–δ definition of a limit, and proving limits with it",
    },
    {
      id: "calc.continuity",
      title: "Continuity: holes, jumps and blow-ups, and functions built from continuous ones",
    },
    {
      id: "calc.ivt",
      title: "The intermediate value theorem, and finding a root by bisection",
    },
    {
      id: "calc.evt",
      title: "The extreme value theorem: a continuous function on a closed interval has a greatest and a least value",
    },
  ],
  requires: ["calc.limits", "logic.quantifiers", "alg.inequalities", "num.absolute-value", "fn.roots"],
  revisits: [
    "calc.squeeze",
    "calc.limits-at-infinity",
    "fn.vertex",
    "ds.bisect",
    "py.bisect-debugging",
    "logic.proof-methods",
  ],
  links: [
    {
      type: "applies",
      from: "logic.quantifiers",
      to: "calc.epsilon-delta",
      note: "The ε–δ definition is a statement with nested quantifiers: for every ε there is a δ such that for every x near a, f(x) is near L. Swap the first two and it says something else entirely.",
    },
    {
      type: "applies",
      from: "py.bisect-debugging",
      to: "calc.ivt",
      note: "Bisection finds the first bad commit by halving a range of commits; on a continuous function the same halving pins a root between two points where the function has opposite signs.",
    },
    {
      type: "contrasts",
      from: "calc.ivt",
      to: "calc.evt",
      note: "Both need a continuous function on a closed interval. The intermediate value theorem says every value between two values is taken; the extreme value theorem says a greatest and a least value are taken.",
    },
  ],
});
