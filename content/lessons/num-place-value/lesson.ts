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
});
