import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-c",
  title: "C: types, arrays and pointers",
  dek: "Python itself, Linux and the libraries under NumPy and PyTorch are written in C, a language that shows memory as it is. Read C programs: their types of fixed width, integer division, arrays and strings laid out byte by byte, and pointers, the addresses that let a program reach any of them.",
  minutes: 60,
  teaches: [
    {
      id: "sys.c-basics",
      title:
        "C programs: compiled to machine code before they run, starting at main; every variable declared with a type of fixed width, such as char, int and long; printf and its format codes; integer division that truncates towards zero; arrays as elements side by side in memory with no check on the index; and strings as arrays of char ending in a zero byte",
    },
    {
      id: "sys.pointers",
      title:
        "Pointers: &x is the address of x and *p the value at the address p holds; pointer arithmetic counts in whole elements, so a[i] is *(a + i); a function given a pointer can change its caller's variable; an array passed to a function arrives as a pointer to its first element",
    },
  ],
  requires: [
    "sys.bytes",
    "sys.byte-order",
    "sys.fixed-width",
    "py.types",
    "py.def",
    "py.for",
    "py.while",
    "py.lists",
    "py.aliasing",
  ],
  revisits: [
    "py.int-float",
    "py.indexing",
    "py.parameters",
    "py.off-by-one",
    "py.immutability",
    "py.shell-streams",
    "sys.bitwise",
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
      note: "C's char, int and long, and their unsigned forms, are the fixed-width integers of Bits and integers, with the same ranges and the same wrapping.",
    },
    {
      type: "contrasts",
      from: "py.aliasing",
      to: "sys.pointers",
      note: "A Python name refers to an object, and two names can share one, but the reference is hidden; a C pointer is the address itself, a number the program can store, print and add to.",
    },
  ],
  tries: [
    {
      id: "c-try-strlen",
      fileName: "strlen.py",
      code: 'memory = bytearray(16)\nmemory[4:10] = b"hello\\x00"\n\n\ndef strlen(mem, p):\n    """Count the bytes from address p up to the zero byte, as C\'s strlen does."""\n    n = 0\n    while mem[p + n] != 0:\n        n += 1\n    return n\n\n\nprint(strlen(memory, 4), strlen(memory, 6))\nmemory[7] = 0\nprint(strlen(memory, 4), memory[4:10])\n',
    },
  ],
});
