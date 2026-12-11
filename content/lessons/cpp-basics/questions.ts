import "server-only";
import { cppMain } from "@/content/cpp";
import { written } from "@/engine/learn/items";

/** The questions written for C++ from C, each served as written. */
export const questions = [
  // References.
  written({
    id: "cb-ref-when",
    concept: "cpp.references",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ref-basics",
    prompt:
      "A C++ reference is given the variable it names at one moment only, and keeps it for the rest of its life. At which moment?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "when it is made",
      accept: [
        "initialisation",
        "initialization",
        "when it is declared",
        "declaration",
        "when it is created",
        "creation",
      ],
    },
    wrong: ["at its first use", "at every assignment", "when the scope ends"],
    explanation:
      "A reference must be bound when it is made, as in int& r = x;, and nothing can rebind it later: assigning to r assigns to x. So int& r; on its own does not compile.",
    hints: ["Can you write int& r; and give it a variable later?", "What does r = y; do once r is bound to x?"],
  }),
  written({
    id: "cb-ref-swap",
    concept: "cpp.references",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ref-basics",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ["int x = 3, y = 8;", "order(x, y);", "order(y, x);", 'std::printf("%d %d\\n", x, y);'],
        [
          "void order(int& a, int& b) {",
          "    if (a > b) {",
          "        int t = a;",
          "        a = b;",
          "        b = t;",
          "    }",
          "}",
        ],
      ),
    },
    key: { kind: "output", expected: "8 3" },
    wrong: ["3 8", "3 3", "8 8"],
    explanation:
      "order puts its two arguments in increasing order, changing the caller's variables through the references. order(x, y) finds 3 and 8 already in order and changes nothing. order(y, x) binds a to y, which is 8, and b to x, which is 3, so it swaps them: y becomes 3 and x becomes 8.",
    hints: ["Inside order, a and b are the caller's variables.", "In the second call, a is y and b is x."],
  }),
  written({
    id: "cb-ref-rebind",
    concept: "cpp.references",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ref-basics",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ["int a = 1, b = 5;", "int& r = a;", "r = b;", "b = 9;", "r += 1;", 'std::printf("%d %d\\n", a, b);'],
      ),
    },
    key: { kind: "output", expected: "6 9" },
    explanation:
      "r is bound to a for good. r = b copies b's value, 5, into a; it does not make r name b. b = 9 changes only b, and r += 1 makes a 6. So a is 6 and b is 9.",
    hints: ["Does r = b; make r another name for b?", "Every line that changes r changes a."],
  }),
  written({
    id: "cb-ref-temporary",
    concept: "cpp.references",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ref-basics",
    prompt: "g++ refuses to compile this program. Which line does its error point to? Count the `#include` as line 1.",
    question: {
      kind: "number",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ["int x = 4;", "twice(x);", "twice(x + 1);", 'std::printf("%d\\n", x);'],
        ["int twice(int& n) {", "    n = n * 2;", "    return n;", "}"],
      ),
    },
    key: { kind: "number", value: 11 },
    run: "line",
    explanation:
      "A plain reference must be bound to a variable, since the function may assign to it. x + 1 is a temporary value with no variable behind it, so twice(x + 1) on line 11 is refused. A parameter of const int& would accept it.",
    hints: ["Which argument is not a variable?", "twice assigns to n: what would it be assigning to?"],
  }),
  written({
    id: "cb-ptr-to-const",
    concept: "cpp.references",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ref-const",
    prompt: "After `const int* p = &x;`, which of `p` and `*p` may the program not assign to?",
    question: { kind: "word" },
    key: { kind: "word", expected: "*p" },
    wrong: ["p", "both", "neither"],
    explanation:
      "Read it from the name leftwards: p is a pointer to an int that is const. The int may not be changed through p, so *p = 1 is refused, but p itself may be pointed at another int.",
    hints: ["Read the declaration from p towards the left.", "Which does the const sit next to, the int or the star?"],
  }),
  written({
    id: "cb-const-ptr",
    concept: "cpp.references",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ref-const",
    prompt: "After `int* const q = &x;`, which of `q` and `*q` may the program not assign to?",
    question: { kind: "word" },
    key: { kind: "word", expected: "q" },
    wrong: ["*q", "both", "neither"],
    explanation:
      "Read from the name leftwards: q is a const pointer to an int. The pointer may never point elsewhere, so q = &y is refused, but the int it points at is not const, so *q = 1 is fine.",
    hints: ["Read the declaration from q towards the left.", "The const is to the right of the star."],
  }),
  written({
    id: "cb-namespace",
    concept: "cpp.references",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ref-const",
    prompt: "In `std::vector`, what kind of thing is `std`, the part before the `::`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "namespace", accept: ["a namespace"] },
    wrong: ["class", "header", "module"],
    explanation:
      "std is the namespace that holds the whole standard library, and :: reaches into it. The header is <vector>, which declares std::vector; the class is vector itself.",
    hints: ["It is a named family of declarations.", "The header is the file you include."],
  }),
  written({
    id: "cb-const-ref-call",
    concept: "cpp.references",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ref-const",
    prompt:
      "g++ refuses to compile this program. Which line does its error point to? Count the first `#include` as line 1.",
    question: {
      kind: "number",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "vector"],
        ["std::vector<int> v{3, 1, 4};", 'std::printf("%d\\n", total(v));'],
        [
          "int total(const std::vector<int>& xs) {",
          "    int sum = 0;",
          "    for (int x : xs) sum += x;",
          "    xs.push_back(sum);",
          "    return sum;",
          "}",
        ],
      ),
    },
    key: { kind: "number", value: 7 },
    run: "line",
    explanation:
      "xs is a const reference, so total promised not to change the vector. Reading it on line 6 is fine; push_back on line 7 would change it, so g++ refuses that line.",
    hints: ["Which lines only read xs?", "const& means the function may look but not change."],
  }),
  written({
    id: "cb-describe",
    concept: "cpp.references",
    mode: "reasoning",
    difficulty: 1,
    slot: "ref-const",
    prompt: [
      'Declarations in C++ are read from the name leftwards. Write two functions for declarations built from `int`, `const`, `*` and `&`, with a space between every part, such as `"int * const * pp"`.',
      '`layers(decl)` returns a list: the name, then what it is, from the outside in, one entry for each `*` or `&` read leftwards (`"pointer"`, `"const pointer"` or `"reference"`), and last the type at the bottom, `"int"` or `"const int"`. A `const` just after a `*` makes that pointer const; a `const` before or after `int` makes the int const. So `layers("int * const * pp")` is `["pp", "pointer", "const pointer", "int"]`: pp is a pointer to a const pointer to an int.',
      '`can_assign(decl, stars)` says whether assigning to the name with `stars` stars in front of it compiles: `can_assign("const int * p", 0)` is `True`, since p itself may change, and `can_assign("const int * p", 1)` is `False`. A reference is only another name, so for `"int & r"`, assigning to `r` assigns to the int it names.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "declarations.py",
      starterCode: "def layers(decl):\n    return []\n\n\ndef can_assign(decl, stars):\n    return True\n",
      tests: `def test_plain():
    expect_equal(layers("int x"), ["x", "int"])
    expect_equal(layers("const int n"), ["n", "const int"])
    expect_equal(layers("int const n"), ["n", "const int"])


def test_pointers():
    expect_equal(layers("const int * p"), ["p", "pointer", "const int"])
    expect_equal(layers("int * const q"), ["q", "const pointer", "int"])
    expect_equal(layers("const int * const r"), ["r", "const pointer", "const int"])
    expect_equal(layers("int * const * pp"), ["pp", "pointer", "const pointer", "int"])
    expect_equal(layers("int const * * pp"), ["pp", "pointer", "pointer", "const int"])


def test_references():
    expect_equal(layers("int & r"), ["r", "reference", "int"])
    expect_equal(layers("const int & r"), ["r", "reference", "const int"])
    expect_equal(layers("int * & rp"), ["rp", "reference", "pointer", "int"])


def test_can_assign():
    expect_equal(can_assign("int x", 0), True)
    expect_equal(can_assign("const int n", 0), False)
    expect_equal(can_assign("const int * p", 0), True)
    expect_equal(can_assign("const int * p", 1), False)
    expect_equal(can_assign("int * const q", 0), False)
    expect_equal(can_assign("int * const q", 1), True)
    expect_equal(can_assign("int * const * pp", 1), False)
    expect_equal(can_assign("int * const * pp", 2), True)


def test_can_assign_through_references():
    expect_equal(can_assign("int & r", 0), True)
    expect_equal(can_assign("const int & r", 0), False)
    expect_equal(can_assign("int * & rp", 0), True)
    expect_equal(can_assign("const int * & rp", 1), False)
`,
    },
    solution: `def layers(decl):
    parts = decl.split()
    name, parts = parts[-1], parts[:-1]
    first = min([i for i, p in enumerate(parts) if p in ("*", "&")] or [len(parts)])
    base = "const int" if "const" in parts[:first] else "int"
    outer = []
    i = first
    while i < len(parts):
        if parts[i] == "&":
            outer.append("reference")
            i += 1
        elif i + 1 < len(parts) and parts[i + 1] == "const":
            outer.append("const pointer")
            i += 2
        else:
            outer.append("pointer")
            i += 1
    return [name] + outer[::-1] + [base]


def can_assign(decl, stars):
    found = layers(decl)[1:]
    if found[0] == "reference":
        found = found[1:]
    return not found[stars].startswith("const")
`,
    hints: [
      "Split on spaces: the name is the last part, and everything before the first * or & is the type at the bottom.",
      "Walk the stars and ampersands left to right, then reverse, since the name is read first.",
      "For can_assign, skip a reference at the front, then look at the layer stars places in.",
    ],
  }),

  // std::string and std::vector.
  written({
    id: "cb-at",
    concept: "cpp.std-types",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "vec-string",
    prompt:
      "Which member function of `std::vector` checks its index and throws `std::out_of_range` if the index is too big?",
    question: { kind: "word" },
    key: { kind: "word", expected: "at", accept: ["at()", "v.at", "v.at()"] },
    wrong: ["operator[]", "front", "data"],
    explanation:
      "v.at(i) checks that i is less than v.size() and throws std::out_of_range if not. v[i] does no check at all, as with an array in C, and front() is the first element.",
    hints: ["[] does no check.", "Its name is two letters long."],
  }),
  written({
    id: "cb-string-eq",
    concept: "cpp.std-types",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "vec-string",
    prompt:
      "In C, `==` on two `char*` values compares their addresses. What does `==` on two `std::string` values compare?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "characters",
      accept: ["the characters", "contents", "the contents", "text", "the text"],
    },
    wrong: ["addresses", "capacities", "lengths only"],
    explanation:
      "std::string's == compares the characters, so two strings holding the same text are equal wherever they are stored. That is one of the things the class does for you that char* did not.",
    hints: [
      "Think of what a Python == on two str values does.",
      "Two strings can hold the same text in different places.",
    ],
  }),
  written({
    id: "cb-dangling",
    concept: "cpp.std-types",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "vec-growth",
    prompt: "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "vector"],
        ["std::vector<int> v{1, 2, 3, 4};", "int& first = v[0];", "v.push_back(5);", 'std::printf("%d\\n", first);'],
      ),
    },
    key: { kind: "word", expected: "heap-use-after-free" },
    run: "error",
    wrong: ["heap-buffer-overflow", "stack-buffer-overflow", "stack-use-after-return"],
    explanation:
      "v starts with exactly 4 elements and a capacity of 4. push_back finds it full, so it moves the elements to a block of 8 and frees the old block. first still refers to the old block's first int, so reading it reads freed heap memory: a heap-use-after-free.",
    hints: ["What is the capacity of a vector made from four values?", "Where does first point after the push?"],
  }),
  written({
    id: "cb-overflow",
    concept: "cpp.std-types",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-string",
    prompt: "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
    question: {
      kind: "word",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "vector"],
        [
          "std::vector<int> v{7, 8, 9};",
          "int sum = 0;",
          "for (std::size_t i = 0; i <= v.size(); ++i) sum += v[i];",
          'std::printf("%d\\n", sum);',
        ],
      ),
    },
    key: { kind: "word", expected: "heap-buffer-overflow" },
    run: "error",
    wrong: ["heap-use-after-free", "stack-buffer-overflow", "signed integer overflow"],
    explanation:
      "The loop runs while i <= 3, so it reads v[3], one past the last element. [] does no check, and the vector's 3 ints fill its heap block exactly, so the read goes past the block: a heap-buffer-overflow. The block is on the heap, not the stack, because the vector owns it.",
    hints: ["How many times does the loop run?", "Where does a vector keep its elements?"],
  }),
  written({
    id: "cb-clear",
    concept: "cpp.std-types",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-growth",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "vector"],
        [
          "std::vector<int> v;",
          "for (int i = 0; i < 5; ++i) v.push_back(i);",
          "v.clear();",
          'std::printf("%zu %zu\\n", v.size(), v.capacity());',
        ],
      ),
    },
    key: { kind: "output", expected: "0 8" },
    wrong: ["0 0", "5 8", "0 5"],
    explanation:
      "Five pushes onto an empty vector take its capacity through 1, 2, 4 and 8. clear() makes the size 0 but keeps the block, so the capacity stays 8, ready to be filled again without asking for memory.",
    hints: ["Capacities go 1, 2, 4, 8.", "Does clear give the block back?"],
  }),
  written({
    id: "cb-moved-total",
    concept: "cpp.std-types",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vec-growth",
    prompt:
      "An empty `std::vector<int>` is given 100 elements with `push_back`, one at a time. g++'s library doubles the capacity when the vector is full, starting from 1. How many elements are moved to a new block, in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 127 },
    explanation:
      "A push moves everything when the vector is full, which happens when it holds 1, 2, 4, 8, 16, 32 and 64 elements, all fewer than 100. That moves 1 + 2 + 4 + 8 + 16 + 32 + 64 = 127 elements, fewer than twice 100, as amortised analysis promises.",
    hints: ["At which sizes is the vector full?", "Add the sizes at which it reallocates: powers of two below 100."],
    check: "sum(1 << i for i in range(10) if (1 << i) < 100)",
  }),
  written({
    id: "cb-vec-model",
    concept: "cpp.std-types",
    mode: "reasoning",
    difficulty: 1,
    slot: "vec-growth",
    prompt: [
      "Model a `std::vector<int>` as g++'s library grows it. Define a class `Vec` with attributes `size`, `capacity` and `moved`, all 0 to start, and these methods:",
      "- `push_back()`: if the vector is full, reallocate to twice its size, or to 1 if it is empty, moving every element; then add one;",
      "- `reserve(n)`: if `n` is more than the capacity, reallocate to exactly `n`; otherwise do nothing;",
      "- `pop_back()` and `clear()`: remove the last element, or all of them, keeping the capacity;",
      "- `shrink_to_fit()`: if there is spare capacity, reallocate to exactly the size.",
      "`moved` counts every element moved by a reallocation.",
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "vec.py",
      starterCode:
        "class Vec:\n    def __init__(self):\n        self.size = 0\n        self.capacity = 0\n        self.moved = 0\n\n    def push_back(self):\n        self.size += 1\n",
      tests: `def pushed(n, v=None):
    v = v or Vec()
    for _ in range(n):
        v.push_back()
    return v


def test_doubling():
    v = Vec()
    caps = []
    for _ in range(9):
        v.push_back()
        caps.append(v.capacity)
    expect_equal(caps, [1, 2, 4, 4, 8, 8, 8, 8, 16])
    expect_equal(v.moved, 1 + 2 + 4 + 8)


def test_reserve():
    v = Vec()
    v.reserve(10)
    expect_equal((v.size, v.capacity, v.moved), (0, 10, 0))
    pushed(10, v)
    expect_equal((v.capacity, v.moved), (10, 0))
    v.push_back()
    expect_equal((v.size, v.capacity, v.moved), (11, 20, 10))
    v.reserve(5)
    expect_equal(v.capacity, 20)


def test_clear_and_pop_keep_the_block():
    v = pushed(5)
    v.pop_back()
    expect_equal((v.size, v.capacity), (4, 8))
    v.clear()
    expect_equal((v.size, v.capacity), (0, 8))
    pushed(8, v)
    expect_equal((v.capacity, v.moved), (8, 7))


def test_shrink():
    v = pushed(5)
    v.shrink_to_fit()
    expect_equal((v.size, v.capacity, v.moved), (5, 5, 12))
    v.shrink_to_fit()
    expect_equal(v.moved, 12)
    v.push_back()
    expect_equal((v.capacity, v.moved), (10, 17))


def test_amortised():
    for n in [1, 7, 100, 1000]:
        expect_equal(pushed(n).moved < 2 * n, True)
`,
    },
    solution: `class Vec:
    def __init__(self):
        self.size = 0
        self.capacity = 0
        self.moved = 0

    def _reallocate(self, capacity):
        self.moved += self.size
        self.capacity = capacity

    def push_back(self):
        if self.size == self.capacity:
            self._reallocate(max(1, 2 * self.size))
        self.size += 1

    def reserve(self, n):
        if n > self.capacity:
            self._reallocate(n)

    def pop_back(self):
        self.size -= 1

    def clear(self):
        self.size = 0

    def shrink_to_fit(self):
        if self.capacity > self.size:
            self._reallocate(self.size)
`,
    hints: [
      "Every method that reallocates moves size elements: write that once.",
      "The new capacity on a full push is twice the size, which is the capacity then, or 1 when it is 0.",
      "reserve and shrink_to_fit reallocate to an exact capacity, and only when it changes in the right direction.",
    ],
  }),
  written({
    id: "cb-dangling-model",
    concept: "cpp.std-types",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "vec-growth",
    prompt: [
      "A program works on one `std::vector<int>`, empty to start and grown as g++'s library grows it: when full, a push moves it to a block twice its size, or 1 when empty. Its operations are strings:",
      '- `"push"` pushes one element;',
      '- `"reserve n"` reserves room for `n` elements;',
      '- `"ref i"` takes a reference to element `i`, which exists; the references are numbered 0, 1, 2 in the order they are taken;',
      '- `"use k"` reads through reference `k`.',
      "Define `dangling(ops)`, which returns the positions in `ops`, counted from 0, of every `use` that reads through a reference taken before the vector last moved to a new block.",
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "dangling.py",
      starterCode: "def dangling(ops):\n    return []\n",
      tests: `def test_no_growth_no_dangling():
    expect_equal(dangling(["push", "push", "ref 0", "use 0"]), [])


def test_a_push_that_moves():
    ops = ["push", "push", "ref 1", "push", "use 0"]
    expect_equal(dangling(ops), [4])


def test_room_to_spare():
    ops = ["push", "push", "push", "ref 2", "push", "use 0"]
    expect_equal(dangling(ops), [])


def test_reserve_first():
    ops = ["reserve 8", "push", "ref 0", "push", "push", "push", "push", "use 0"]
    expect_equal(dangling(ops), [])


def test_reserve_moves_too():
    ops = ["push", "ref 0", "reserve 4", "use 0", "ref 0", "use 1", "use 0"]
    expect_equal(dangling(ops), [3, 6])


def test_reserve_less_does_nothing():
    ops = ["reserve 4", "push", "ref 0", "reserve 2", "use 0"]
    expect_equal(dangling(ops), [])


def test_several():
    ops = ["push", "ref 0", "push", "ref 1", "use 1", "push", "use 0", "use 1", "ref 2", "use 2"]
    expect_equal(dangling(ops), [6, 7])
`,
    },
    solution: `def dangling(ops):
    size = capacity = 0
    block = 0
    taken = []
    bad = []
    for at, op in enumerate(ops):
        word, *rest = op.split()
        if word == "push":
            if size == capacity:
                capacity = max(1, 2 * size)
                block += 1
            size += 1
        elif word == "reserve":
            n = int(rest[0])
            if n > capacity:
                capacity = n
                block += 1
        elif word == "ref":
            taken.append(block)
        elif word == "use":
            if taken[int(rest[0])] != block:
                bad.append(at)
    return bad
`,
    hints: [
      "Keep size and capacity as the vector would, and count the blocks it has had.",
      "Remember, for each reference, which block it was taken in.",
      "A use dangles if the vector has moved to another block since its reference was taken.",
    ],
  }),
];
