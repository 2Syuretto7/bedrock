import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-move",
  title: "Copies and moves",
  dek: "Assigning a vector of a billion floats copies a billion floats. Sometimes that is what you want; often the old vector is about to vanish anyway, and C++ can hand its block over for the cost of two pointers. Learn when C++ copies, how a class with a raw pointer must copy itself, and how moves, rvalue references and std::move make handing over safe.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.copy",
      title:
        "Copy constructors and copy assignment: T(const T&), which makes a new object as a copy, and operator=, which copies into one that exists; when each runs, in declarations, assignments, and passing and returning by value; the copies the compiler writes, member by member, which copy a raw pointer's address but not its block, so two objects free one block; deep copies written by hand, safe when an object is assigned to itself; = delete; and the rule of three",
    },
    {
      id: "cpp.move",
      title:
        "Move semantics, rvalue references and the rule of five: lvalues, which have names, and rvalues, temporaries about to vanish; T&&, which binds only to an rvalue; a move constructor and move assignment that take the source's block and leave it empty but valid; std::move, a cast that only says a name may be moved from; noexcept moves, which let a vector move rather than copy as it grows; copy elision on return; and the rule of five, or of zero",
    },
  ],
  requires: ["cpp.raii", "cpp.smart-pointers", "cpp.references", "cpp.std-types"],
  revisits: ["sys.memory-bugs", "sys.heap", "ds.amortised", "py.aliasing", "py.special-methods"],
  links: [
    {
      type: "contrasts",
      from: "py.aliasing",
      to: "cpp.copy",
      note: "In Python b = a never copies: both names share one object. In C++ b = a copies the whole object unless a class says otherwise, so a big copy can hide in a line that looks like nothing.",
    },
    {
      type: "applies",
      from: "cpp.copy",
      to: "cpp.move",
      note: "A move is a copy that may plunder its source: the same job as a copy, for a source that will not be used again, done without copying the block.",
    },
    {
      type: "applies",
      from: "cpp.smart-pointers",
      to: "cpp.move",
      note: "A unique_ptr has a move constructor and a deleted copy constructor: moving is the one way to hand its ownership on.",
    },
  ],
  tries: [
    {
      id: "cm-try-copy",
      fileName: "copies.py",
      code: "import copy\n\na = [[1, 2], [3, 4]]\nb = a\nc = copy.copy(a)\nd = copy.deepcopy(a)\na[0].append(9)\nprint(b[0], c[0], d[0])\nprint(b is a, c is a, c[0] is a[0], d[0] is a[0])\n",
    },
  ],
});
