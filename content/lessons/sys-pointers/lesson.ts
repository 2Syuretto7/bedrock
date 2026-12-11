import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-pointers",
  title: "Pointers",
  dek: "A pointer is a variable that holds an address. Read C that takes addresses with & and follows them with *, passes them to functions so they can change their caller's variables, and adds to them to walk an array, where a[i] turns out to mean *(a + i).",
  minutes: 50,
  teaches: [
    {
      id: "sys.pointers",
      title:
        "Pointers: &x is the address of x and *p the value at the address p holds; every pointer takes 8 bytes on a 64-bit machine; arguments are copied, so a function changes its caller's variables only through their addresses; and NULL, the pointer that points nowhere",
    },
    {
      id: "sys.pointer-arithmetic",
      title:
        "Pointer arithmetic: adding to a pointer counts in whole elements, so a[i] is *(a + i) and the address of a[i] is the start plus i times the element's size; subtracting pointers into one array counts the elements between; and an array passed to a function arrives as a pointer to its first element, its length lost",
    },
  ],
  requires: [
    "sys.c-basics",
    "sys.c-arrays",
    "sys.bytes",
    "sys.byte-order",
    "py.aliasing",
    "py.parameters",
    "py.def",
    "py.while",
  ],
  revisits: ["py.indexing", "py.immutability", "py.lists", "sys.fixed-width", "sys.utf8", "sys.masks"],
  links: [
    {
      type: "contrasts",
      from: "py.aliasing",
      to: "sys.pointers",
      note: "A Python name refers to an object, and two names can share one, but the reference is hidden; a C pointer is the address itself, a number the program can store, print and add to.",
    },
    {
      type: "formalises",
      from: "sys.c-arrays",
      to: "sys.pointer-arithmetic",
      note: "Indexing an array was always arithmetic on its address: a[i] is defined as *(a + i), the start moved on i elements.",
    },
    {
      type: "applies",
      from: "sys.pointers",
      to: "sys.pointer-arithmetic",
      note: "Pointer arithmetic is a pointer moved: the same address, plus a count of elements, followed with *.",
    },
  ],
  tries: [
    {
      id: "ptr-try-strlen",
      fileName: "strlen.py",
      code: 'memory = bytearray(16)\nmemory[4:10] = b"hello\\x00"\n\n\ndef strlen(mem, p):\n    """Count the bytes from address p up to the zero byte, as C\'s strlen does."""\n    n = 0\n    while mem[p + n] != 0:\n        n += 1\n    return n\n\n\nprint(strlen(memory, 4), strlen(memory, 6))\nmemory[7] = 0\nprint(strlen(memory, 4), memory[4:10])\n',
    },
  ],
});
