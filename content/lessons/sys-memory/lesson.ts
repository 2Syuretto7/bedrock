import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-memory",
  title: "The stack and the heap",
  dek: "A running program keeps its variables in two places. The stack holds a frame for each call still running and gives it back the moment the call returns; the heap holds memory the program asks for itself, which lasts until it is freed. See where each variable lives, and for how long.",
  minutes: 55,
  teaches: [
    {
      id: "sys.stack",
      title:
        "The stack: each call gets a frame for its parameters, its local variables and where to return to, pushed when the call starts and popped when it returns, so a local variable lasts only as long as its call; the stack is small, so recursion too deep overflows it",
    },
    {
      id: "sys.heap",
      title:
        "The heap: memory asked for with malloc, by elements with sizeof, and resized with realloc, which lasts, whatever function is running, until it is given back with free; blocks reached only through pointers, which may share one; and Python's objects, which live on the heap and are freed when nothing refers to them",
    },
  ],
  requires: [
    "sys.pointers",
    "sys.pointer-arithmetic",
    "sys.structs",
    "sys.c-basics",
    "py.call-stack",
    "py.recursion",
    "ds.stacks-queues",
  ],
  revisits: ["py.scope", "py.closures", "py.aliasing", "sys.bytes", "ds.big-o", "py.parameters", "sys.alignment"],
  links: [
    {
      type: "formalises",
      from: "py.call-stack",
      to: "sys.stack",
      note: "The call stack of the recursion lessons is a real region of memory: each frame is a block of bytes holding a call's variables and the address to return to.",
    },
    {
      type: "applies",
      from: "ds.stacks-queues",
      to: "sys.stack",
      note: "Calls are made and finished last in, first out, so the memory for them is a stack: a call's frame is pushed when it starts and popped when it returns.",
    },
    {
      type: "contrasts",
      from: "sys.stack",
      to: "sys.heap",
      note: "The stack frees a call's memory by itself the moment the call returns; the heap keeps a block for as long as the program wants it, and frees it only when told.",
    },
  ],
  tries: [
    {
      id: "mem-try-depth",
      fileName: "depth.py",
      code: 'import sys\n\n\ndef down(n):\n    if n == 0:\n        return 0\n    return 1 + down(n - 1)\n\n\nprint(sys.getrecursionlimit())\nprint(down(500))\ntry:\n    down(5000)\nexcept RecursionError as e:\n    print("RecursionError:", e)\n',
    },
  ],
});
