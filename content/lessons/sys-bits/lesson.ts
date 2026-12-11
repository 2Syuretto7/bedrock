import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-bits",
  title: "Bits and integers",
  dek: "Inside the machine every integer is a fixed row of bits. Work on the bits themselves with and, or, exclusive or, not and the shifts, pick bits out with masks, and see what a fixed width does to arithmetic: unsigned numbers that wrap round, two's complement for negative ones, and overflow.",
  minutes: 55,
  teaches: [
    {
      id: "sys.bitwise",
      title:
        "Bitwise operations: &, |, ^ and ~ applied to each place of a binary number at once, the shifts << and >> as multiplying and dividing by powers of two, and masks that pick out, set, clear and flip chosen bits",
    },
    {
      id: "sys.fixed-width",
      title:
        "Fixed-width integers: n bits hold 0 to 2ⁿ − 1 unsigned, or −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1 in two's complement, where the top bit is worth −2ⁿ⁻¹; negating as flipping every bit and adding 1; arithmetic that wraps round modulo 2ⁿ, and overflow",
    },
  ],
  requires: [
    "py.bases",
    "num.binary",
    "num.hex",
    "num.bit-patterns",
    "num.modular",
    "logic.connectives",
    "py.operators",
  ],
  revisits: [
    "num.place-value",
    "py.f-strings",
    "dm.congruences",
    "dm.modular-inverses",
    "dm.diagonal",
    "py.boolean-logic",
    "num.integers",
    "py.def",
  ],
  links: [
    {
      type: "applies",
      from: "logic.connectives",
      to: "sys.bitwise",
      note: "The operators &, | and ^ apply and, or and exclusive or to each pair of bits at once, so one integer holds a row of truth values.",
    },
    {
      type: "applies",
      from: "dm.congruences",
      to: "sys.fixed-width",
      note: "Arithmetic on n-bit integers is arithmetic modulo 2ⁿ: each result is replaced by the one value in range that is congruent to it.",
    },
    {
      type: "contrasts",
      from: "py.float-representation",
      to: "sys.fixed-width",
      note: "A fixed-width integer is exact but has a hard ceiling it wraps past; a float of the same size reaches vastly larger numbers by giving up exactness.",
    },
  ],
  tries: [
    {
      id: "bt-try-patterns",
      fileName: "patterns.py",
      code: 'def byte(n):\n    """The 8 bits that hold n in a signed byte."""\n    return f"{n & 0xFF:08b}"\n\n\nfor n in [1, 5, 127, -1, -5, -128]:\n    print(f"{n:5}  {byte(n)}")\n',
    },
  ],
});
