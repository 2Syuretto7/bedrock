import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-optimiser",
  title: "The optimiser",
  dek: "The same loop, compiled with -O0 and with -O3, can differ in speed by ten times or more, and nothing in the source says why. Learn what the optimisation levels do, how to read the assembly they produce to see it for yourself, and how the compiler turns a loop over floats into instructions that add four or eight at a time.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.optimisation-levels",
      title:
        "Optimisation levels, inlining and reading the assembly: -O0, which keeps every variable in memory for the debugger, -O1, -O2 and -O3, -Os and -Og; the as-if rule, which lets the compiler change anything it cannot be caught changing; constant folding, dead code elimination and moving work out of loops; inlining, which replaces a call with the function's body and opens it to all the rest; and reading x86-64 assembly in Intel syntax, with arguments in edi and esi, an int returned in eax, and mov, add, imul, lea, cmp, jumps and ret",
    },
    {
      id: "cpp.vectorisation",
      title:
        "Auto-vectorisation and SIMD: registers holding several values, 128-bit xmm for four floats, 256-bit ymm with AVX2 for eight; packed instructions such as addps and paddd against scalar ones such as addss; what a loop needs to be vectorised, a count known on entry, contiguous elements, no iteration needing an earlier one's result and pointers known not to overlap; the scalar tail that finishes what the vector loop leaves; reductions, which add in several lanes and so in another order, allowed for floats only under -ffast-math; and -fopt-info-vec, which reports what was vectorised",
    },
  ],
  requires: ["cpp.contiguous", "cpp.aos-soa", "cpp.templates", "cpp.references"],
  revisits: ["sys.compilation", "sys.stack", "py.float-representation", "py.float-comparison", "sys.bitwise"],
  links: [
    {
      type: "applies",
      from: "cpp.aos-soa",
      to: "cpp.vectorisation",
      note: "A struct of arrays puts the values a loop reads side by side, which is exactly what a packed load of four or eight needs; an array of structs would have to gather them.",
    },
    {
      type: "applies",
      from: "py.float-representation",
      to: "cpp.vectorisation",
      note: "Because every float addition rounds, adding the same numbers in another order can give another answer, and that is why a vectorised float sum needs permission to reorder.",
    },
    {
      type: "applies",
      from: "cpp.optimisation-levels",
      to: "cpp.vectorisation",
      note: "Vectorisation is one of the optimiser's passes: GCC runs it fully at -O3, and the assembly is where you see whether it happened.",
    },
  ],
  tries: [
    {
      id: "co-try-order",
      fileName: "order.py",
      code: "def left_to_right(values):\n    total = 0.0\n    for v in values:\n        total += v\n    return total\n\n\nxs = [1e16, 1.0, -1e16, 1.0]\n\n# One at a time, as a scalar loop adds them.\nprint(left_to_right(xs))\n\n# In two lanes, as a vectorised loop adds them: lane i takes every second value.\nlanes = [left_to_right(xs[i::2]) for i in range(2)]\nprint(lanes, left_to_right(lanes))\n\nprint((0.1 + 0.2) + 0.3, 0.1 + (0.2 + 0.3))\n",
    },
  ],
});
