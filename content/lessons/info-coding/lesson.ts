import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "info-coding",
  title: "Source coding",
  dek: "Give common symbols short codewords and rare ones long, and a message shrinks. How far? No code can beat the entropy, and one comes within a bit of it. Meet the inequality that every readable code obeys, then build the best code of all with a greedy algorithm and prove that it is the best.",
  minutes: 50,
  teaches: [
    {
      id: "info.prefix-codes",
      title: "Prefix codes and the Kraft inequality",
    },
    {
      id: "info.source-coding",
      title: "Shannon's source coding theorem: entropy as the least average length",
    },
    {
      id: "info.huffman",
      title: "Huffman coding, the best prefix code for one symbol at a time",
    },
  ],
  requires: [
    "info.surprise",
    "info.entropy",
    "info.kl",
    "info.cross-entropy",
    "ds.greedy",
    "ds.exchange-argument",
    "dm.rooted-trees",
    "dm.induction",
  ],
  revisits: ["info.chain-rule", "info.channels", "info.channel-coding", "ds.heaps", "sys.utf8", "seq.geometric-sum"],
  links: [
    {
      type: "applies",
      from: "ds.exchange-argument",
      to: "info.huffman",
      note: "Swapping two codewords never helps when the rarer symbol already has the longer one, so some best code pairs the two rarest symbols, which is the first greedy step.",
    },
    {
      type: "applies",
      from: "info.kl",
      to: "info.source-coding",
      note: "Every set of codeword lengths is a distribution in disguise, and the bits a code wastes are the divergence of that distribution from the truth.",
    },
  ],
});
