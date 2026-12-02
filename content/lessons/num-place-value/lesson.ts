import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-place-value",
  title: "Place value and bases",
  dek: "Why the 8 in 86,400 means eighty thousand, and the same idea in twos, which is how every computer stores every number.",
  minutes: 50,
  teaches: [
    { id: "num.place-value", title: "Place value and powers of ten" },
    { id: "num.binary", title: "Binary: place value in base two" },
    {
      id: "num.bit-patterns",
      title: "n digits in base b make b to the n patterns",
    },
    { id: "num.hex", title: "Hexadecimal, four bits to a digit" },
  ],
  requires: ["py.print", "py.literals"],
  questions: [
    { id: "pv-digit", kind: "number" },
    { id: "pv-expanded", kind: "number" },
    { id: "pv-binary-read", kind: "number" },
    { id: "pv-binary-write", kind: "number" },
    { id: "pv-byte-max", kind: "number" },
    { id: "pv-sixteen-bits", kind: "number" },
    { id: "pv-hex", kind: "number" },
    {
      id: "pv-literals",
      kind: "output",
      code: "print(0b1011)\nprint(0x1f)\nprint(1_000_000)\n",
    },
    {
      id: "pv-binary-sum",
      kind: "choice",
      options: ["`8`", "`0b1000`", "`1000`", "`200`"],
      code: "print(0b100 + 0b100)\n",
    },
    {
      id: "pv-leading-zero",
      kind: "choice",
      options: [
        "It prints `12`",
        "It prints `012`",
        "It prints `10`",
        "It stops with `SyntaxError`",
      ],
      code: "print(012)\n",
    },
  ],
});
