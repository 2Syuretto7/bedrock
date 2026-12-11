import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-memory-bugs",
  title: "Memory bugs",
  dek: "C checks nothing: not whether a block is freed, nor freed twice, nor read after it is gone, nor written past its end. Learn the four bugs that follow, why they may crash at once, much later or never, and how AddressSanitizer and Valgrind catch each one at the line where it happens.",
  minutes: 50,
  teaches: [
    {
      id: "sys.memory-bugs",
      title:
        "Memory bugs: leaks, double frees, use after free, and buffer overflows on the heap and on the stack; why they may crash at once, much later or never, and open security holes; and ownership, deciding which part of a program frees each block, and setting a pointer to NULL once its block is freed",
    },
    {
      id: "sys.sanitisers",
      title:
        "Finding memory bugs: AddressSanitizer, turned on with -fsanitize=address, which poisons the bytes around every block and every freed block and stops a program at its first bad access, reporting the error, the line, and where the block was allocated and freed; LeakSanitizer's report of leaks at exit; and Valgrind, which checks the unchanged program, many times more slowly",
    },
  ],
  requires: ["sys.heap", "sys.stack", "sys.pointers", "sys.pointer-arithmetic", "sys.c-arrays"],
  revisits: ["sys.c-basics", "sys.structs", "py.error-types", "py.try-except", "py.classes", "py.dicts"],
  links: [
    {
      type: "applies",
      from: "sys.c-arrays",
      to: "sys.memory-bugs",
      note: "Nothing checks a C array's index, so a loop that runs once too often writes past the end: a buffer overflow.",
    },
    {
      type: "contrasts",
      from: "py.error-types",
      to: "sys.sanitisers",
      note: "Python checks every index and raises IndexError at once; C checks nothing, and only a sanitiser compiled into the program adds the checks that stop it at a bad access.",
    },
    {
      type: "applies",
      from: "sys.memory-bugs",
      to: "sys.sanitisers",
      note: "A sanitiser names each memory bug by its kind, heap-use-after-free or heap-buffer-overflow, at the line where it happens.",
    },
  ],
  tries: [
    {
      id: "mb-try-checked",
      fileName: "checked.py",
      code: 'xs = [1, 2, 3]\nys = xs\ndel xs  # removes a name, not the list\nprint(ys)\n\ntry:\n    print(ys[3])\nexcept IndexError as e:\n    print("IndexError:", e)\n\nbuf = bytearray(4)\ntry:\n    buf[4] = 1\nexcept IndexError as e:\n    print("IndexError:", e)\n',
    },
  ],
});
