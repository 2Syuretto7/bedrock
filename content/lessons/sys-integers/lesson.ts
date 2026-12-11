import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-integers",
  title: "Fixed-width integers",
  dek: "The machine keeps every integer in a fixed number of bits, and that width is a hard wall. See how n bits hold numbers unsigned and in two's complement, why negating is flipping and adding 1, how sums wrap round past the wall, and how to tell when an answer has overflowed.",
  minutes: 55,
  teaches: [
    {
      id: "sys.fixed-width",
      title:
        "Fixed-width integers: n bits hold 0 to 2ⁿ − 1 unsigned, or −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1 in two's complement, where the top bit is worth −2ⁿ⁻¹; negating as flipping every bit and adding 1; and widening by copying the sign bit",
    },
    {
      id: "sys.overflow",
      title:
        "Overflow: arithmetic on n bits wraps round modulo 2ⁿ, so an answer outside the range is replaced by the one in range congruent to it; unsigned overflow as a carry out of the top bit, signed overflow as two numbers of one sign giving the other, and checking before it happens",
    },
  ],
  requires: ["sys.bitwise", "sys.masks", "num.binary", "num.modular", "num.integers", "py.def"],
  revisits: [
    "dm.congruences",
    "dm.modular-inverses",
    "dm.diagonal",
    "num.number-line",
    "py.f-strings",
    "py.if",
    "py.raise",
    "logic.proof-methods",
  ],
  links: [
    {
      type: "applies",
      from: "dm.congruences",
      to: "sys.overflow",
      note: "Arithmetic on n-bit integers is arithmetic modulo 2ⁿ: each result is replaced by the one value in range that is congruent to it.",
    },
    {
      type: "contrasts",
      from: "py.float-representation",
      to: "sys.fixed-width",
      note: "A fixed-width integer is exact but has a hard ceiling it wraps past; a float of the same size reaches vastly larger numbers by giving up exactness.",
    },
    {
      type: "applies",
      from: "sys.fixed-width",
      to: "sys.overflow",
      note: "A pattern's signed and unsigned readings differ by 2ⁿ or not at all, so one adder serves both, and only the test for overflow differs.",
    },
  ],
  tries: [
    {
      id: "fw-try-patterns",
      fileName: "patterns.py",
      code: 'def byte(n):\n    """The 8 bits that hold n in a signed byte."""\n    return f"{n & 0xFF:08b}"\n\n\nfor n in [1, 5, 127, -1, -5, -128]:\n    print(f"{n:5}  {byte(n)}")\n',
    },
    {
      id: "ov-try-wrap",
      fileName: "wrap.py",
      code: 'def as_int8(x):\n    """What a signed byte holds after an answer x is squeezed into 8 bits."""\n    x &= 0xFF\n    return x - 256 if x >= 128 else x\n\n\ncount = 120\nfor _ in range(12):\n    count = as_int8(count + 1)\n    print(count, end=" ")\nprint()\n',
    },
  ],
});
