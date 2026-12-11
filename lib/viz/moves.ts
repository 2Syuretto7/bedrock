/**
 * One line of C++ at a time, run on a Buffer that owns a block of ints and
 * says which of its special member functions runs, for the visual of the
 * lesson on copies and moves: whether the line copies the block, moves it
 * or does neither, and how big each Buffer is afterwards. Each case is a
 * real program, held against g++ in tests/unit/viz-cpp.test.ts.
 */

/** The class every case uses: a block of n ints, with all five special members written out, each saying it ran. */
export const BUFFER = [
  "#include <algorithm>",
  "#include <cstdio>",
  "#include <utility>",
  "#include <vector>",
  "",
  "class Buffer {",
  "public:",
  '    explicit Buffer(std::size_t n) : n_(n), data_(new int[n]()) { std::printf("make %zu\\n", n_); }',
  "    ~Buffer() { delete[] data_; }",
  "    Buffer(const Buffer& o) : n_(o.n_), data_(new int[o.n_]) {",
  "        std::copy(o.data_, o.data_ + n_, data_);",
  '        std::printf("copy %zu\\n", n_);',
  "    }",
  "    Buffer(Buffer&& o) noexcept : n_(o.n_), data_(o.data_) {",
  "        o.n_ = 0;",
  "        o.data_ = nullptr;",
  '        std::printf("move %zu\\n", n_);',
  "    }",
  "    Buffer& operator=(const Buffer& o) {",
  "        if (this != &o) {",
  "            int* fresh = new int[o.n_];",
  "            std::copy(o.data_, o.data_ + o.n_, fresh);",
  "            delete[] data_;",
  "            data_ = fresh;",
  "            n_ = o.n_;",
  "        }",
  '        std::printf("copy= %zu\\n", n_);',
  "        return *this;",
  "    }",
  "    Buffer& operator=(Buffer&& o) noexcept {",
  "        if (this != &o) {",
  "            delete[] data_;",
  "            data_ = std::exchange(o.data_, nullptr);",
  "            n_ = std::exchange(o.n_, 0);",
  "        }",
  '        std::printf("move= %zu\\n", n_);',
  "        return *this;",
  "    }",
  "    std::size_t size() const { return n_; }",
  "",
  "private:",
  "    std::size_t n_;",
  "    int* data_;",
  "};",
  "",
  "Buffer make(std::size_t n) { return Buffer(n); }",
  'void take(Buffer b) { std::printf("took %zu\\n", b.size()); }',
  "",
];

export type MoveCase = {
  /** The line in question, as the learner chooses it. */
  label: string;
  /** main's lines: what is set up first, then the line itself, then what it prints about the sizes. */
  setup: string[];
  line: string;
  after: string;
  /** What the whole program prints, made and all. */
  prints: string[];
  /** Which special member the line runs, in words. */
  runs: string;
  note: string;
};

const sizes = 'std::printf("a %zu, b %zu\\n", a.size(), b.size());';
const sizesV = 'std::printf("a %zu, v %zu\\n", a.size(), v.size());';

export const MOVE_CASES: MoveCase[] = [
  {
    label: "Buffer b = a;",
    setup: ["Buffer a(3);"],
    line: "Buffer b = a;",
    after: sizes,
    prints: ["make 3", "copy 3", "a 3, b 3"],
    runs: "copy constructor",
    note: "a is a name, an lvalue, which the program may still use, so b is made as a copy: a new block of 3 ints, and every int copied into it.",
  },
  {
    label: "Buffer b = std::move(a);",
    setup: ["Buffer a(3);"],
    line: "Buffer b = std::move(a);",
    after: sizes,
    prints: ["make 3", "move 3", "a 0, b 3"],
    runs: "move constructor",
    note: "std::move(a) says a may be moved from, so b takes a's block: two pointers and a size copied, whatever the block's size. a is left empty.",
  },
  {
    label: "b = a;",
    setup: ["Buffer a(3);", "Buffer b(1);"],
    line: "b = a;",
    after: sizes,
    prints: ["make 3", "make 1", "copy= 3", "a 3, b 3"],
    runs: "copy assignment",
    note: "b already exists, so this is assignment, not construction: b gets a fresh block holding a copy of a's, and frees its old one.",
  },
  {
    label: "b = std::move(a);",
    setup: ["Buffer a(3);", "Buffer b(1);"],
    line: "b = std::move(a);",
    after: sizes,
    prints: ["make 3", "make 1", "move= 3", "a 0, b 3"],
    runs: "move assignment",
    note: "b frees its own block and takes a's. Nothing is copied but a pointer and a size.",
  },
  {
    label: "Buffer b = make(3);",
    setup: ["Buffer a(2);"],
    line: "Buffer b = make(3);",
    after: sizes,
    prints: ["make 2", "make 3", "a 2, b 3"],
    runs: "neither",
    note: "make returns a temporary, and C++17 promises to build it straight into b: no copy and no move, only the one make.",
  },
  {
    label: "take(a);",
    setup: ["Buffer a(3);", "Buffer b(1);"],
    line: "take(a);",
    after: sizes,
    prints: ["make 3", "make 1", "copy 3", "took 3", "a 3, b 1"],
    runs: "copy constructor",
    note: "take's parameter is a Buffer passed by value, so it is made as a copy of a. A const Buffer& parameter would copy nothing.",
  },
  {
    label: "take(std::move(a));",
    setup: ["Buffer a(3);", "Buffer b(1);"],
    line: "take(std::move(a));",
    after: sizes,
    prints: ["make 3", "make 1", "move 3", "took 3", "a 0, b 1"],
    runs: "move constructor",
    note: "The parameter is made by moving from a, so take ends up owning a's block, and frees it when it returns.",
  },
  {
    label: "v.push_back(a);",
    setup: ["Buffer a(3);", "std::vector<Buffer> v;"],
    line: "v.push_back(a);",
    after: sizesV,
    prints: ["make 3", "copy 3", "a 3, v 1"],
    runs: "copy constructor",
    note: "push_back of a name copies it into the vector's block. a is untouched.",
  },
  {
    label: "v.push_back(std::move(a));",
    setup: ["Buffer a(3);", "std::vector<Buffer> v;"],
    line: "v.push_back(std::move(a));",
    after: sizesV,
    prints: ["make 3", "move 3", "a 0, v 1"],
    runs: "move constructor",
    note: "push_back of an rvalue moves it in: the vector's element takes a's block.",
  },
  {
    label: "const a, then std::move(a)",
    setup: ["const Buffer a(3);"],
    line: "Buffer b = std::move(a);",
    after: sizes,
    prints: ["make 3", "copy 3", "a 3, b 3"],
    runs: "copy constructor",
    note: "a is const, so it may not be emptied. std::move(a) is a const Buffer&&, which the move constructor cannot take, so the copy constructor runs instead, silently.",
  },
];

/** The whole program for a case. */
export function moveProgram(c: MoveCase): string[] {
  return [...BUFFER, "int main() {", ...[...c.setup, c.line, c.after].map((l) => `    ${l}`), "}"];
}
