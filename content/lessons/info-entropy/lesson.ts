import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "info-entropy",
  title: "Information and entropy",
  dek: "How much does a message tell you? As much as it was unlikely. Measure surprise in bits, see why only a logarithm will do, then average it: entropy, the one number behind compression, noisy channels and the loss of every language model.",
  minutes: 50,
  teaches: [
    {
      id: "info.surprise",
      title: "Information as surprise: −log p, measured in bits",
    },
    {
      id: "info.entropy",
      title: "Entropy: the average surprise, and its largest value",
    },
  ],
  requires: ["ex.logarithms", "ex.log-laws", "prob.independence", "prob.random-variables", "prob.expectation"],
  revisits: [
    "ex.natural-log",
    "ds.binary-search",
    "calc.optimisation",
    "mv.constrained-examples",
    "prob.discrete-families",
  ],
  links: [
    {
      type: "applies",
      from: "ex.log-laws",
      to: "info.surprise",
      note: "Chances of independent events multiply. The log of a product is a sum, so their surprises add, as amounts of information should.",
    },
    {
      type: "formalises",
      from: "mv.constrained-examples",
      to: "info.entropy",
      note: "Lagrange multipliers found where entropy is greatest. One inequality for the logarithm proves it, and says exactly when the greatest value is reached.",
    },
  ],
});
