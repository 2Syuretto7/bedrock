import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-c",
  title: "C: types and arrays",
  dek: "Python itself, Linux and the libraries under NumPy and PyTorch are written in C, a language that shows memory as it is. Read C programs: compiled before they run, every variable a type of fixed width, integer division that drops the fraction, and arrays and strings laid out byte by byte with nothing to check an index.",
  minutes: 50,
  teaches: [
    {
      id: "sys.c-basics",
      title:
        "C programs: compiled to machine code before they run, starting at main; every variable declared with a type of fixed width, such as char, int and long; printf and its format codes; integer division that truncates towards zero; and signed overflow as undefined behaviour",
    },
    {
      id: "sys.c-arrays",
      title:
        "C arrays and strings: elements side by side in memory, with a length fixed when declared, stored nowhere and never checked; sizeof in bytes, and sizeof xs / sizeof xs[0] for the length; loops over an array; and strings as arrays of char ending in a zero byte",
    },
  ],
  requires: ["sys.bytes", "sys.fixed-width", "sys.overflow", "py.types", "py.def", "py.for", "py.while", "py.lists"],
  revisits: [
    "py.int-float",
    "py.indexing",
    "py.off-by-one",
    "py.strings",
    "sys.utf8",
    "sys.byte-order",
    "py.modules-packages",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.types",
      to: "sys.c-basics",
      note: "Python checks types as the program runs, and a name can hold a value of any type; C fixes every variable's type before the program runs, and the type fixes its size in bytes.",
    },
    {
      type: "applies",
      from: "sys.fixed-width",
      to: "sys.c-basics",
      note: "C's char, short, int and long, and their unsigned forms, are the fixed-width integers of Fixed-width integers, with the same ranges and, unsigned, the same wrapping.",
    },
    {
      type: "contrasts",
      from: "py.lists",
      to: "sys.c-arrays",
      note: "A Python list knows its length, grows, and checks every index; a C array is its elements alone, side by side, with a length fixed when it is declared and no check on the index.",
    },
    {
      type: "applies",
      from: "sys.bytes",
      to: "sys.c-arrays",
      note: "A C string is the bytes of Bytes and text in an array of char, with a zero byte after them to mark the end.",
    },
  ],
  tries: [
    {
      id: "c-try-overflow",
      fileName: "past_the_end.py",
      code: 'memory = bytearray(12)  # int xs[2] at address 0, then int n at address 8\n\n\ndef store(address, value):\n    """Write a 4-byte little-endian int, as C does, with no check on the address."""\n    memory[address:address + 4] = value.to_bytes(4, "little", signed=True)\n\n\ndef load(address):\n    return int.from_bytes(memory[address:address + 4], "little", signed=True)\n\n\nstore(8, 5)       # n = 5\nfor i in range(3):\n    store(4 * i, 10 * (i + 1))   # xs[i] = ..., once too often\nprint(load(0), load(4), load(8))\n',
    },
  ],
});
