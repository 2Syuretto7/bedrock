import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "info-compression",
  title: "Compression and language models",
  dek: "Text has memory: after a q comes a u. Measure how much entropy is left once the past is known, then turn any next-symbol model into a compressor that wastes less than two bits on a whole message. A language model's loss is the size of the file it would make, and perplexity is the same number in other clothes.",
  minutes: 50,
  teaches: [
    {
      id: "info.entropy-rate",
      title: "The entropy rate of a source with memory",
    },
    {
      id: "info.arithmetic-coding",
      title: "Arithmetic coding: a model's probabilities turned into bits",
    },
    {
      id: "info.perplexity",
      title: "Bits per byte and perplexity: a language model as a compressor",
    },
  ],
  requires: [
    "info.surprise",
    "info.joint-entropy",
    "info.chain-rule",
    "info.cross-entropy",
    "info.prefix-codes",
    "info.source-coding",
    "info.huffman",
    "prob.markov-chains",
    "prob.stationary",
  ],
  revisits: ["info.kl", "info.mutual-information", "info.data-processing", "seq.limits", "ex.logarithms"],
  links: [
    {
      type: "contrasts",
      from: "info.huffman",
      to: "info.arithmetic-coding",
      note: "Huffman rounds every symbol to whole bits and needs a table. Arithmetic coding rounds once, at the end of the message, and lets the chances change at every symbol.",
    },
    {
      type: "applies",
      from: "info.cross-entropy",
      to: "info.perplexity",
      note: "The average surprise of a text under a model is its cross-entropy loss, and perplexity is 2 to that power.",
    },
    {
      type: "applies",
      from: "prob.stationary",
      to: "info.entropy-rate",
      note: "The stationary distribution says how often the chain is in each state, and so how much each row's entropy counts.",
    },
  ],
});
