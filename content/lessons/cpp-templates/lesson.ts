import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-templates",
  title: "Templates and the standard library",
  dek: "C's qsort sorts anything, by calling a comparison through a pointer for every pair it compares. C++'s std::sort sorts anything too, and runs several times faster, because the compiler writes a fresh copy of it for each type, with the comparison written in. Learn function and class templates, and the containers, iterators and algorithms of the standard library built from them.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.templates",
      title:
        "Function and class templates: template <typename T>, a pattern the compiler fills in; deducing T from the arguments, which never converts, and naming it, as in biggest<double>; instantiation, a copy written at compile time for each set of arguments used, so errors appear only when a type lacks what the template asks of it; class templates such as Stack<T> and std::vector<T>; non-type parameters, as in std::array<int, 4>; why templates live in headers; and why a template costs nothing at run time where a function pointer does",
    },
    {
      id: "cpp.stl",
      title:
        "Containers, iterators and algorithms from the standard library: vector, array, map and set, which keep keys sorted in a balanced tree, and unordered_map and unordered_set, which hash them; map's [] inserting a missing key; iterators, with begin() and end() one past the last, as a half-open range; algorithms that take a range, such as sort, find, count, accumulate, max_element, lower_bound and reverse; lambdas as comparisons and predicates; the erase and remove idiom; iterators invalidated when a vector grows; and each operation's cost",
    },
  ],
  requires: ["cpp.std-types", "cpp.references", "cpp.move"],
  revisits: [
    "cpp.copy",
    "ds.hash-tables",
    "ds.balanced-trees",
    "ds.binary-search",
    "ds.big-o",
    "py.key-functions",
    "py.iterators",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.protocols",
      to: "cpp.templates",
      note: "Python checks that an object has what a function asks of it as the call runs; C++ checks a template's type when it writes the copy, at compile time, so a missing operator is a build error rather than a crash.",
    },
    {
      type: "formalises",
      from: "ds.bisect",
      to: "cpp.stl",
      note: "The standard library's lower_bound and upper_bound are bisect_left and bisect_right for any sorted range: the first position not less than the value, and the first greater than it.",
    },
    {
      type: "applies",
      from: "cpp.templates",
      to: "cpp.stl",
      note: "Every container and algorithm in the standard library is a template, written once and compiled afresh for each type it holds or sorts.",
    },
  ],
  tries: [
    {
      id: "ct-try-bisect",
      fileName: "ranges.py",
      code: 'import bisect\n\nxs = sorted([7, 2, 9, 4, 4, 1])\nprint(xs)\nprint(bisect.bisect_left(xs, 4), bisect.bisect_right(xs, 4))\nprint(bisect.bisect_left(xs, 5), bisect.bisect_left(xs, 10))\nprint(sorted(["pear", "fig", "banana"], key=len, reverse=True))\n',
    },
  ],
});
