import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-basics",
  title: "C++ from C",
  dek: "Every C program you have written is nearly a C++ program already. C++ adds what C makes you do by hand: references that name a variable twice without a pointer in sight, const that the compiler enforces, namespaces that keep names apart, and std::string and std::vector, which own their memory so you never call malloc or free. Learn them, and what a vector does with memory as it grows.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.references",
      title:
        "References, const and namespaces: a reference as a second name for a variable, bound once when it is made and never null, so a function can change its caller's variables without pointers; const, checked by the compiler, on variables, on references that pass large values without copying them, and on pointers, read from right to left; and namespaces, such as std, with :: and using",
    },
    {
      id: "cpp.std-types",
      title:
        "std::string and std::vector in place of raw arrays: values that own their memory on the heap, copy it when assigned and free it themselves; size and capacity, push_back doubling the capacity when it is full so appending takes amortised constant time, and reserve; [] unchecked and at() checked; and pointers and references into a vector left dangling when it moves to a bigger block",
    },
  ],
  requires: ["sys.c-basics", "sys.c-arrays", "sys.pointers", "sys.heap", "sys.compilation"],
  revisits: ["sys.pointer-arithmetic", "sys.memory-bugs", "sys.sanitisers", "ds.amortised", "py.aliasing", "py.lists"],
  links: [
    {
      type: "formalises",
      from: "py.aliasing",
      to: "cpp.references",
      note: "Two Python names for one list are two names for one object; a C++ reference is exactly that for any variable, ints included, fixed when it is made and checked by the compiler.",
    },
    {
      type: "contrasts",
      from: "sys.pointers",
      to: "cpp.references",
      note: "A pointer is a value of its own, which may be null and may be pointed somewhere else; a reference is only another name, always bound to the variable it was made with.",
    },
    {
      type: "applies",
      from: "ds.amortised",
      to: "cpp.std-types",
      note: "A std::vector doubles its capacity when it is full, so n appends copy fewer than 2n elements in all: amortised constant time for each, as the dynamic array of the analysis.",
    },
    {
      type: "contrasts",
      from: "py.lists",
      to: "cpp.std-types",
      note: "A Python list holds references to objects anywhere on the heap; a std::vector<int> holds the ints themselves, side by side in one block, which is why it is fast to walk.",
    },
  ],
  tries: [
    {
      id: "cb-try-growth",
      fileName: "growth.py",
      code: "import sys\n\nxs = []\nlast = sys.getsizeof(xs)\nprint(0, last)\nfor n in range(1, 40):\n    xs.append(n)\n    size = sys.getsizeof(xs)\n    if size != last:\n        print(n, size)\n        last = size\n",
    },
  ],
});
