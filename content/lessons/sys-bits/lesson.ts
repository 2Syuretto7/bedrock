import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-bits",
  title: "Bitwise operations",
  dek: "Inside the machine every integer is a row of bits, and the processor can work on all of them at once. Combine numbers bit by bit with and, or, exclusive or and not, move bits with the shifts, and use masks to pick out, set, clear and flip just the bits you choose, as flags, packed fields and a few classic tricks.",
  minutes: 50,
  teaches: [
    {
      id: "sys.bitwise",
      title:
        "Bitwise operations: &, | and ^ combine two integers place by place with no carries, ~ flips every bit, and the shifts << and >> move every bit, multiplying and dividing by powers of two",
    },
    {
      id: "sys.masks",
      title:
        "Masks: an integer whose 1 bits mark the places wanted, so & keeps them, | sets them, & ~ clears them and ^ flips them; bit flags combined with | and tested with &; fields packed into one integer; and x & (x − 1), which clears the lowest 1 bit",
    },
  ],
  requires: [
    "py.bases",
    "num.binary",
    "num.hex",
    "num.bit-patterns",
    "logic.connectives",
    "py.operators",
  ],
  revisits: ["num.place-value", "py.f-strings", "py.boolean-logic", "num.integers", "py.def", "py.while"],
  links: [
    {
      type: "applies",
      from: "logic.connectives",
      to: "sys.bitwise",
      note: "The operators &, | and ^ apply and, or and exclusive or to each pair of bits at once, so one integer holds a row of truth values.",
    },
    {
      type: "applies",
      from: "sys.bitwise",
      to: "sys.masks",
      note: "A mask is one operand of a bitwise operation chosen so that the operation touches only the bits it marks.",
    },
    {
      type: "contrasts",
      from: "py.sets",
      to: "sys.masks",
      note: "A set of small whole numbers can be kept as the bits of one integer, | for union and & for intersection: far smaller and faster than a Python set, but only for members from 0 to the width.",
    },
  ],
  tries: [
    {
      id: "bt-try-flags",
      fileName: "flags.py",
      code: 'BOLD = 1 << 0\nITALIC = 1 << 1\nUNDERLINE = 1 << 2\n\nstyle = BOLD | UNDERLINE\nprint(f"{style:03b}", bool(style & ITALIC), bool(style & UNDERLINE))\n\nstyle ^= ITALIC\nstyle &= ~BOLD\nprint(f"{style:03b}")\n\nx = 0b1011_0100\nwhile x:\n    print(f"{x:08b}")\n    x &= x - 1\n',
    },
  ],
});
