import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-error",
  title: "Cancellation and stable formulas",
  dek: "Two numbers that agree in ten digits leave six when one is taken from the other. See where the digits go, do the subtraction on paper before the machine can, and build the softmax and the cross-entropy loss the way every library builds them.",
  minutes: 50,
  teaches: [
    {
      id: "nm.cancellation",
      title: "Cancellation: how a subtraction loses digits",
    },
    {
      id: "nm.stable-formulas",
      title: "Rewriting a formula so that nothing cancels",
    },
    {
      id: "nm.log-sum-exp",
      title: "Log-sum-exp, and a softmax that never overflows",
    },
  ],
  requires: ["nm.rounding", "nm.special-values", "fn.quadratic-formula", "info.cross-entropy"],
  revisits: ["mv.gradient-checking", "calc.taylor-polynomials", "ex.log-laws", "info.perplexity", "prob.variance"],
  links: [
    {
      type: "formalises",
      from: "mv.gradient-checking",
      to: "nm.cancellation",
      note: "The step in a gradient check cannot be too small because the two losses then agree in nearly every digit, and those digits cancel.",
    },
    {
      type: "applies",
      from: "info.cross-entropy",
      to: "nm.log-sum-exp",
      note: "A cross-entropy loss is a score less the log-sum-exp of all the scores, so it can be worked out without ever forming a probability.",
    },
  ],
  tries: [
    {
      id: "er-try-softmax",
      fileName: "softmax.py",
      code: 'import math\n\n\ndef softmax(scores):\n    largest = max(scores)\n    weights = [math.exp(s - largest) for s in scores]\n    total = sum(weights)\n    return [w / total for w in weights]\n\n\ndef log_sum_exp(scores):\n    largest = max(scores)\n    return largest + math.log(sum(math.exp(s - largest) for s in scores))\n\n\nfor scores in ([1.0, 2.0, 3.0], [1001.0, 1002.0, 1003.0], [-1001.0, -1000.0]):\n    print(scores)\n    print("  chances    ", [round(p, 4) for p in softmax(scores)])\n    print("  log-sum-exp", round(log_sum_exp(scores), 4))\n\n# The plain way, on the second list.\nprint(math.exp(1001.0))\n',
    },
  ],
});
