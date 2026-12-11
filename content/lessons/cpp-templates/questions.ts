import "server-only";
import { cppMain, lineOf } from "@/content/cpp";
import { written } from "@/engine/learn/items";

/** The template the lesson is built round, above main. */
const BIGGEST = ["template <typename T>", "T biggest(T a, T b) {", "    return a < b ? b : a;", "}"];

const conflict = cppMain(
  ["cstdio"],
  [
    "int n = 4;",
    "double x = 2.5;",
    'std::printf("%d\\n", biggest(n, 7));',
    'std::printf("%g\\n", biggest(x, 1.0));',
    'std::printf("%g\\n", biggest(n, x));',
    'std::printf("%g\\n", biggest<double>(n, x));',
  ],
  BIGGEST,
);

const missing = cppMain(
  ["cstdio"],
  ["Point p{1, 2};", "Point q{3, 0};", "Point r = biggest(p, q);", 'std::printf("%d\\n", r.x);'],
  ["struct Point {", "    int x, y;", "};", "", ...BIGGEST],
);

const invalidated = cppMain(
  ["cstdio", "vector"],
  ["std::vector<int> v{1, 2, 3, 4};", "int& first = v[0];", "v.push_back(5);", 'std::printf("%d\\n", first);'],
);

/** The questions written for Templates and the standard library, each served as written. */
export const questions = [
  // Function and class templates.
  written({
    id: "tp-type",
    concept: "cpp.templates",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "tpl-functions",
    prompt:
      "`template <typename T> T biggest(T a, T b)`. In the call `biggest(3L, 8L)`, what type does the compiler deduce for `T`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "long", accept: ["long int"] },
    wrong: ["int", "long long", "double"],
    explanation:
      "The L suffix makes each literal a long, and both arguments agree, so T is long and the compiler writes a copy of biggest for longs.",
    hints: ["What type does the suffix L give a literal?", "Both arguments must say the same type."],
  }),
  written({
    id: "tp-count",
    concept: "cpp.templates",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tpl-functions",
    prompt:
      "A program calls `biggest(1, 2)`, `biggest('a', 'b')`, `biggest(1.5, 2.5)`, `biggest(3, 4)` and `biggest<double>(1, 2)`, where `biggest` is `template <typename T> T biggest(T a, T b)`. How many copies of `biggest` does the compiler write?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "4", "2"],
    explanation:
      "One copy for each type T stands for: int, for the first and fourth calls; char, for 'a' and 'b'; and double, for 1.5 and 2.5 and for biggest<double>, which names double outright. Three in all.",
    hints: ["Calls with the same T share one copy.", "biggest<double> names T rather than deducing it."],
  }),
  written({
    id: "tp-header",
    concept: "cpp.templates",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "tpl-classes",
    prompt:
      "A template's whole definition must be visible wherever the compiler writes a copy of it. So in what kind of file is a template usually written?",
    question: { kind: "word" },
    key: { kind: "word", expected: "header", accept: ["a header", "header file", "headers", ".h file", ".hpp file"] },
    wrong: ["source file", "object file", "library"],
    explanation:
      "A copy is written in each file that uses the template, from its definition, so every such file must include the whole definition: it goes in a header, not in a .cpp file compiled once on its own.",
    hints: ["Each file that uses the template must see its body.", "What does #include bring into a file?"],
  }),
  written({
    id: "tp-qsort",
    concept: "cpp.templates",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "tpl-classes",
    prompt:
      "`std::sort` runs several times faster than C's `qsort` on a vector of ints, with the same algorithm. In each of `std::sort`'s copies, the compiler can do what to the comparison that `qsort`'s function pointer stops it doing?",
    question: { kind: "word" },
    key: { kind: "word", expected: "inline it", accept: ["inline", "inlined", "inlining", "inline the comparison"] },
    wrong: ["cache it", "parallelise it", "skip it"],
    explanation:
      "qsort calls the comparison through a pointer, which the compiler cannot see through, once for every pair. std::sort is a template over the comparison, so each copy has it written in and the optimiser inlines it, often into one instruction.",
    hints: ["What does an indirect call through a pointer hide?", "The copy for int knows exactly how ints compare."],
  }),
  written({
    id: "tp-array",
    concept: "cpp.templates",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tpl-classes",
    prompt: "What does this C++ program print? An `int` is 4 bytes here.",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["array", "cstdio"],
        [
          "std::array<int, 4> a{};",
          "std::array<int, 6> b{};",
          'std::printf("%zu %zu %zu\\n", a.size(), sizeof(a), sizeof(b));',
        ],
      ),
    },
    key: { kind: "output", expected: "4 16 24" },
    wrong: ["4 8 8", "4 4 6", "4 16 16"],
    explanation:
      "std::array<int, N> holds its N ints inside the object itself, with no pointer to a heap block, so sizeof is N times 4: 16 for four and 24 for six. Different N make different types.",
    hints: ["Where does std::array keep its elements?", "A std::vector's sizeof would not depend on its size."],
  }),
  written({
    id: "tp-stack",
    concept: "cpp.templates",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "tpl-classes",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "string", "vector"],
        [
          "Stack<int> s;",
          "Stack<std::string> t;",
          "s.push(3);",
          "s.push(8);",
          't.push("go");',
          "int top = s.pop();",
          'std::printf("%d %zu %s\\n", top, s.size(), t.pop().c_str());',
        ],
        [
          "template <typename T>",
          "class Stack {",
          "public:",
          "    void push(const T& x) { items.push_back(x); }",
          "    T pop() {",
          "        T x = items.back();",
          "        items.pop_back();",
          "        return x;",
          "    }",
          "    std::size_t size() const { return items.size(); }",
          "",
          "private:",
          "    std::vector<T> items;",
          "};",
        ],
      ),
    },
    key: { kind: "output", expected: "8 1 go" },
    wrong: ["3 1 go", "8 2 go", "8 3 go"],
    explanation:
      "Stack<int> and Stack<std::string> are two classes written from one template, each with its own vector. s holds 3 then 8; pop takes the last pushed, 8, leaving one. t pops its one string, go.",
    hints: ["A stack takes from the end it was pushed to.", "s and t share nothing."],
  }),
  written({
    id: "tp-conflict-line",
    concept: "cpp.templates",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "tpl-functions",
    prompt: "g++ refuses to compile this program. Which line does its error point to? Count the `#include` as line 1.",
    question: { kind: "number", lang: "cpp", code: conflict },
    key: { kind: "number", value: lineOf(conflict, "biggest(n, x)") },
    run: "line",
    explanation: `biggest(n, 7) deduces int from both, and biggest(x, 1.0) double from both. In biggest(n, x), on line ${lineOf(conflict, "biggest(n, x)")}, n says T is int and x says double; deduction never converts, so no copy matches. biggest<double>(n, x) names T, so n is converted and it compiles.`,
    hints: [
      "Find the call whose arguments have different types.",
      "Naming T with <double> lets the arguments convert.",
    ],
  }),
  written({
    id: "tp-missing-op",
    concept: "cpp.templates",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "tpl-functions",
    prompt:
      "g++ refuses to compile this program. Which line does its first error point to? Count the `#include` as line 1.",
    question: { kind: "number", lang: "cpp", code: missing },
    key: { kind: "number", value: lineOf(missing, "return a < b") },
    run: "line",
    explanation: `T is deduced as Point, so the compiler writes a copy of biggest for Points, and only then finds that a < b, on line ${lineOf(missing, "return a < b")} inside the template, has no meaning for two Points. The error points there, inside the template, with a note naming the call that asked for the copy.`,
    hints: [
      "The call itself deduces T without trouble.",
      "What does the body of biggest ask a Point to be able to do?",
    ],
  }),
  written({
    id: "tp-nontype",
    concept: "cpp.templates",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "tpl-classes",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ['std::printf("%d %d\\n", times<3>(4) + times<5>(1), times<2>(times<3>(2)));'],
        ["template <int N>", "int times(int x) {", "    return N * x;", "}"],
      ),
    },
    key: { kind: "output", expected: "17 12" },
    explanation:
      "N is a number fixed at compile time, so times<3> multiplies by 3 and times<5> by 5: 12 + 5 is 17. times<3>(2) is 6, and times<2> of that is 12. Each N used is its own copy.",
    hints: ["Each copy has N written in as a constant.", "Work out the inner call first."],
  }),
  written({
    id: "tp-instances-model",
    concept: "cpp.templates",
    mode: "reasoning",
    difficulty: 1,
    slot: "tpl-functions",
    prompt: [
      "Model what g++ does with calls to `template <typename T> T biggest(T a, T b)`. Each call is a pair `(named, args)`: `named` is the type written in angle brackets, as in `biggest<double>(3, 4.5)`, or `None`, and `args` is a list of the two arguments' types, as strings.",
      'Define `instances(calls)`, which returns the list of copies the compiler writes, as strings such as `"biggest<int>"`, in the order first needed, each once. A call with no named type deduces `T` from its arguments, which must agree exactly; if any call\'s arguments disagree, the build fails and `instances` returns `None`.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "instances.py",
      starterCode: "def instances(calls):\n    return []\n",
      tests: `def test_one_copy_per_type():
    calls = [(None, ["int", "int"]), (None, ["double", "double"]), (None, ["int", "int"])]
    expect_equal(instances(calls), ["biggest<int>", "biggest<double>"])


def test_named_type_needs_no_agreement():
    expect_equal(instances([("double", ["int", "double"])]), ["biggest<double>"])
    expect_equal(instances([(None, ["char", "char"]), ("int", ["char", "char"])]), ["biggest<char>", "biggest<int>"])


def test_a_conflict_fails_the_build():
    expect_equal(instances([(None, ["int", "int"]), (None, ["int", "double"])]), None)
    expect_equal(instances([(None, ["long", "int"])]), None)


def test_no_calls():
    expect_equal(instances([]), [])


def test_order_is_first_use():
    calls = [(None, ["long", "long"]), ("int", ["int", "int"]), (None, ["long", "long"]), (None, ["int", "int"])]
    expect_equal(instances(calls), ["biggest<long>", "biggest<int>"])
`,
    },
    solution: `def instances(calls):
    written = []
    for named, args in calls:
        if named is None:
            if len(set(args)) != 1:
                return None
            named = args[0]
        copy = f"biggest<{named}>"
        if copy not in written:
            written.append(copy)
    return written
`,
    hints: [
      "Work out T for each call first: the named type, or the arguments' type when they agree.",
      "A conflict anywhere fails the whole build, whatever came before it.",
      "Keep each copy once, in the order first needed.",
    ],
  }),

  // Containers, iterators and algorithms.
  written({
    id: "st-map-order",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "stl-containers",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "map", "string"],
        [
          "std::map<std::string, int> ages;",
          'ages["mira"] = 31;',
          'ages["dev"] = 27;',
          'ages["asha"] = 45;',
          'ages["dev"] = 28;',
          'for (const auto& [name, age] : ages) std::printf("%s %d\\n", name.c_str(), age);',
        ],
      ),
    },
    key: { kind: "output", expected: "asha 45\ndev 28\nmira 31" },
    wrong: ["mira 31\ndev 28\nasha 45", "asha 45\ndev 27\nmira 31", "mira 31\ndev 27\nasha 45\ndev 28"],
    explanation:
      "A std::map keeps one value for each key, in a balanced tree sorted by key, so a loop visits the keys in order: asha, dev, mira. Assigning to dev a second time replaces 27 with 28.",
    hints: ["In what order does a std::map hold its keys?", "Can a map hold a key twice?"],
  }),
  written({
    id: "st-bracket",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "stl-containers",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "map", "string"],
        [
          'std::map<std::string, int> stock{{"tea", 3}};',
          'int coffee = stock["coffee"];',
          'std::size_t milk = stock.count("milk");',
          'std::printf("%d %zu %zu\\n", coffee, milk, stock.size());',
        ],
      ),
    },
    key: { kind: "output", expected: "0 0 2" },
    wrong: ["0 0 1", "0 0 3", "0 1 3"],
    explanation:
      'stock["coffee"] finds no coffee, so it inserts coffee with the value 0 and returns that: the map now has two keys. count only looks, so milk is not added.',
    hints: ["What does [] do with a key that is not there?", "Which of the two lookups only looks?"],
  }),
  written({
    id: "st-end",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "stl-containers",
    prompt:
      "`auto it = std::find(v.begin(), v.end(), 42);` and 42 is not in `v`. What does `it` equal? Answer with the call that gives the same iterator.",
    question: { kind: "word" },
    key: { kind: "word", expected: "v.end()", accept: ["end()", "v.end", "end"] },
    wrong: ["nullptr", "v.begin()", "-1"],
    explanation:
      "Algorithms report not found by returning the end of the range they were given, here v.end(), one past the last element. So compare it with v.end() before reading *it.",
    hints: ["Iterators are not pointers that can be null.", "Which position is never an element?"],
  }),
  written({
    id: "st-unordered",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "stl-containers",
    prompt:
      "Finding a key in a `std::map` with n keys takes logarithmic time. How long does finding one in a `std::unordered_map` take, on average?",
    question: { kind: "word" },
    key: { kind: "word", expected: "constant", accept: ["O(1)", "constant time"] },
    wrong: ["logarithmic", "linear", "n log n"],
    explanation:
      "std::unordered_map is a hash table: the key's hash picks a bucket, so a lookup takes constant time on average. std::map walks a balanced tree, O(log n), but keeps its keys in order.",
    hints: ["What data structure is an unordered_map?", "A hash goes straight to a bucket."],
  }),
  written({
    id: "st-accumulate",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "stl-algorithms",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "numeric", "vector"],
        [
          "std::vector<double> prices{1.5, 2.5, 2.75};",
          "int a = std::accumulate(prices.begin(), prices.end(), 0);",
          "double b = std::accumulate(prices.begin(), prices.end(), 0.0);",
          'std::printf("%d %g\\n", a, b);',
        ],
      ),
    },
    key: { kind: "output", expected: "5 6.75" },
    wrong: ["6 6.75", "6.75 6.75", "4 6.75"],
    explanation:
      "accumulate adds in the type of its starting value. Starting from the int 0, each sum is cut back to an int: 0 + 1.5 is 1, 1 + 2.5 is 3, 3 + 2.75 is 5. Starting from 0.0 keeps the fractions: 6.75.",
    hints: ["What type is the running total?", "Converting a double to an int drops the fraction at each step."],
  }),
  written({
    id: "st-invalidated",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "stl-containers",
    prompt: "This program is built with `-fsanitize=address,undefined` and run. What error does the sanitiser report?",
    question: { kind: "word", lang: "cpp", code: invalidated },
    key: { kind: "word", expected: "heap-use-after-free" },
    run: "error",
    wrong: ["heap-buffer-overflow", "stack-use-after-scope", "detected memory leaks"],
    explanation:
      "A vector made from four values has room for four, so push_back(5) moves the elements to a new, bigger block and frees the old one. first still refers into the old block, so reading it reads freed memory.",
    hints: ["Does the vector have room for a fifth element?", "Where does first refer to after the vector moves?"],
  }),
  written({
    id: "st-sort-lambda",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "stl-algorithms",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["algorithm", "cstdio", "cstdlib", "vector"],
        [
          "std::vector<int> v{-7, 3, -1, 5, 8};",
          "std::sort(v.begin(), v.end(), [](int a, int b) { return std::abs(a) < std::abs(b); });",
          'for (int x : v) std::printf("%d ", x);',
          'std::printf("\\n");',
        ],
      ),
    },
    key: { kind: "output", expected: "-1 3 5 -7 8" },
    wrong: ["-7 -1 3 5 8", "8 -7 5 3 -1", "1 3 5 7 8"],
    explanation:
      "The lambda says a comes before b when a is nearer zero, so the vector is sorted by absolute value, 1, 3, 5, 7, 8, keeping each number's sign.",
    hints: ["What does the lambda compare?", "Sorting changes the order, not the values."],
  }),
  written({
    id: "st-set",
    concept: "cpp.stl",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "stl-containers",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio", "set", "vector"],
        [
          "std::vector<int> v{5, 1, 5, 3, 1, 9};",
          "std::set<int> s(v.begin(), v.end());",
          'std::printf("%zu %zu %d %d\\n", v.size(), s.size(), *s.begin(), *s.rbegin());',
        ],
      ),
    },
    key: { kind: "output", expected: "6 4 1 9" },
    wrong: ["6 6 1 9", "6 4 5 9", "4 4 1 9"],
    explanation:
      "The set is built from the vector's range and keeps one of each value, sorted: 1, 3, 5, 9. So it has 4, begins with 1 and, read from the back with rbegin, ends with 9. The vector still has all 6.",
    hints: ["A set holds each value once.", "In what order does a std::set keep its values?"],
  }),
  written({
    id: "st-bounds",
    concept: "cpp.stl",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "stl-algorithms",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["algorithm", "cstdio", "vector"],
        [
          "std::vector<int> v{2, 4, 4, 4, 7, 9};",
          "auto lo = std::lower_bound(v.begin(), v.end(), 4);",
          "auto hi = std::upper_bound(v.begin(), v.end(), 4);",
          "auto at = std::lower_bound(v.begin(), v.end(), 8);",
          'std::printf("%td %td %td %d\\n", lo - v.begin(), hi - v.begin(), hi - lo, *at);',
        ],
      ),
    },
    key: { kind: "output", expected: "1 4 3 9" },
    explanation:
      "lower_bound finds the first element not less than 4, at index 1; upper_bound the first greater than 4, the 7 at index 4. The range between holds the three 4s. The first element not less than 8 is 9.",
    hints: [
      "lower_bound: the first that is not less. upper_bound: the first that is greater.",
      "Subtracting iterators gives a distance.",
    ],
  }),
  written({
    id: "st-remove-erase",
    concept: "cpp.stl",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "stl-algorithms",
    prompt: "What does this C++ program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["algorithm", "cstdio", "vector"],
        [
          "std::vector<int> v{3, 8, 1, 6, 4, 7};",
          "auto small = [](int x) { return x < 5; };",
          "auto end = std::remove_if(v.begin(), v.end(), small);",
          'std::printf("%zu %td\\n", v.size(), end - v.begin());',
          "v.erase(end, v.end());",
          'for (int x : v) std::printf("%d ", x);',
          'std::printf("%zu\\n", v.size());',
        ],
      ),
    },
    key: { kind: "output", expected: "6 3\n8 6 7 3" },
    explanation:
      "remove_if moves the elements to keep, 8, 6 and 7, to the front in order and returns where they end, 3 places in, but cannot change the vector's size, still 6. erase then cuts off everything from there: 8 6 7, and a size of 3.",
    hints: ["remove_if keeps the elements for which the lambda is false.", "Which call changes the size?"],
  }),
  written({
    id: "st-erase-model",
    concept: "cpp.stl",
    mode: "reasoning",
    difficulty: 1,
    slot: "stl-algorithms",
    prompt: [
      "Write `remove_if(xs, pred)` as `std::remove_if` works, on a Python list: in place and in one pass, move every element for which `pred` is false to the front, keeping their order, and return the index where they end. It must not change the list's length or make a new list.",
      "Then write `erase_if(xs, pred)`, which uses it, then deletes everything from that index on, and returns how many elements it removed.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "remove.py",
      starterCode: "def remove_if(xs, pred):\n    return 0\n\n\ndef erase_if(xs, pred):\n    return 0\n",
      tests: `def small(x):
    return x < 5


def test_remove_if_keeps_order_and_length():
    xs = [3, 8, 1, 6, 4, 7]
    end = remove_if(xs, small)
    expect_equal(end, 3)
    expect_equal(xs[:end], [8, 6, 7])
    expect_equal(len(xs), 6)


def test_remove_if_works_in_place():
    xs = [9, 1, 9]
    same = xs
    remove_if(xs, small)
    expect_equal(same is xs, True)
    expect_equal(xs[:2], [9, 9])


def test_nothing_or_everything_removed():
    xs = [6, 7]
    expect_equal(remove_if(xs, small), 2)
    expect_equal(xs, [6, 7])
    expect_equal(remove_if([1, 2, 3], small), 0)


def test_erase_if():
    xs = [3, 8, 1, 6, 4, 7]
    expect_equal(erase_if(xs, small), 3)
    expect_equal(xs, [8, 6, 7])
    ys = []
    expect_equal(erase_if(ys, small), 0)
    expect_equal(ys, [])
`,
    },
    solution: `def remove_if(xs, pred):
    write = 0
    for read in range(len(xs)):
        if not pred(xs[read]):
            xs[write] = xs[read]
            write += 1
    return write


def erase_if(xs, pred):
    end = remove_if(xs, pred)
    removed = len(xs) - end
    del xs[end:]
    return removed
`,
    hints: [
      "Keep two positions: where you read, and where the next kept element goes.",
      "An element is kept when pred is false.",
      "del xs[end:] cuts off the tail in place.",
    ],
  }),
  written({
    id: "st-comparator-model",
    concept: "cpp.stl",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "stl-algorithms",
    prompt: [
      "This C++ sorts words counted in a map, most frequent first, ties in alphabetical order:",
      "```cpp\nstd::vector<std::pair<std::string, int>> rows(counts.begin(), counts.end());\nstd::sort(rows.begin(), rows.end(), [](const auto& a, const auto& b) {\n    if (a.second != b.second) return a.second > b.second;\n    return a.first < b.first;\n});\n```",
      "Write `ranked(counts)` in Python, which takes a dictionary from words to counts and returns its `(word, count)` pairs in the same order, as a list.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "ranked.py",
      starterCode: "def ranked(counts):\n    return list(counts.items())\n",
      tests: `def test_most_frequent_first():
    expect_equal(ranked({"a": 1, "b": 3, "c": 2}), [("b", 3), ("c", 2), ("a", 1)])


def test_ties_alphabetical():
    expect_equal(ranked({"pear": 2, "fig": 2, "apple": 5, "kiwi": 2}), [("apple", 5), ("fig", 2), ("kiwi", 2), ("pear", 2)])


def test_empty_and_one():
    expect_equal(ranked({}), [])
    expect_equal(ranked({"x": 0}), [("x", 0)])


def test_leaves_the_dictionary_alone():
    counts = {"b": 1, "a": 1}
    expect_equal(ranked(counts), [("a", 1), ("b", 1)])
    expect_equal(list(counts), ["b", "a"])
`,
    },
    solution: `def ranked(counts):
    return sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
`,
    hints: [
      "Python's sorted takes a key rather than a comparison.",
      "A key that is a tuple sorts by its first item, then its second.",
      "Negating the count puts the largest first.",
    ],
  }),
];
