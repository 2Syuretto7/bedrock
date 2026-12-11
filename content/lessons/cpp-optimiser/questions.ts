import "server-only";
import { cppMain } from "@/content/cpp";
import { written } from "@/engine/learn/items";
import { ASM } from "@/lib/viz/asm";

/** The questions written for The optimiser, each served as written. */
export const questions = [
  // Optimisation levels, inlining and assembly.
  written({
    id: "ol-debug",
    concept: "cpp.optimisation-levels",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "opt-levels",
    prompt:
      "You want to step through a build line by line in a debugger and see every variable's value. Which optimisation level suits it best?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-O0", accept: ["O0", "-Og", "Og"] },
    wrong: ["-O2", "-O3", "-Os"],
    explanation:
      "-O0 translates each line on its own and keeps every variable in memory, so the debugger can find it at every line. -Og is a gentler choice with the same aim. -O2 and -O3 keep values in registers, reorder lines and delete some altogether.",
    hints: ["Which level changes the program least?", "Optimised code may have no variable left to show."],
  }),
  written({
    id: "ol-as-if",
    concept: "cpp.optimisation-levels",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "opt-levels",
    prompt:
      "The standard lets a compiler change a program in any way that leaves its observable behaviour, its output and its volatile reads and writes, unchanged. What is this rule called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "as-if", accept: ["as if", "the as-if rule", "as-if rule"] },
    wrong: ["zero-overhead", "one definition", "strict aliasing"],
    explanation:
      "The as-if rule: the program must behave as if it had run line by line, and anything nobody can observe, the compiler may change.",
    hints: ["The program must behave ___ it had been run line by line.", "Two short words, joined."],
  }),
  written({
    id: "ol-stack",
    concept: "cpp.optimisation-levels",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "opt-levels",
    prompt: "At -O0, `int square(int x)` stores `x` before multiplying it, and loads it back. Where does it store it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "stack", accept: ["the stack", "stack frame", "the stack frame"] },
    wrong: ["heap", "register", "cache"],
    explanation:
      "At -O0 every local lives in the function's stack frame, at an address such as -4[rbp], and is loaded and stored around every use, so a debugger can always find it. From -O1 on it stays in a register.",
    hints: ["Where do a function's locals live in C?", "-4[rbp] is an address near the frame pointer."],
  }),
  written({
    id: "ol-return",
    concept: "cpp.optimisation-levels",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "opt-inline",
    prompt: "On x86-64 Linux, which 32-bit register holds the `int` a function returns?",
    question: { kind: "word" },
    key: { kind: "word", expected: "eax", accept: ["rax"] },
    wrong: ["edi", "esi", "esp"],
    explanation:
      "An int result goes back in eax, the low half of rax. edi and esi bring in the first two arguments, and esp is the stack pointer.",
    hints: ["square ends with mov eax, edi, then ret.", "The first argument arrives somewhere else."],
  }),
  written({
    id: "ol-deleted",
    concept: "cpp.optimisation-levels",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "opt-levels",
    prompt:
      "A benchmark times `for (long i = 0; i < n; ++i) s += i;` and never uses `s` afterwards. Built at -O2, the timed part takes no time at all. What has the optimiser done to the loop?",
    question: { kind: "word" },
    key: { kind: "word", expected: "deleted it", accept: ["removed it", "eliminated it", "deleted", "removed"] },
    wrong: ["vectorised it", "unrolled it", "inlined it"],
    explanation:
      "No output depends on s, so by the as-if rule the loop is dead code and is deleted. Use the result, for instance by printing it, so the work must be done.",
    hints: ["Can anything the program prints tell whether the loop ran?", "Work nobody sees need not be done."],
  }),
  written({
    id: "ol-inline",
    concept: "cpp.optimisation-levels",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "opt-inline",
    prompt:
      "The optimiser replaces a call to a small function with a copy of its body, so the caller's constants can flow into it. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "inlining", accept: ["inline expansion", "inlined", "inline"] },
    wrong: ["unrolling", "folding", "hoisting"],
    explanation:
      "Inlining. It saves the call, and once the body is in place, constant folding and the rest can work across what used to be the boundary.",
    hints: ["The body is put in line with the caller.", "-O0 never does it."],
  }),
  written({
    id: "ol-as-if-program",
    concept: "cpp.optimisation-levels",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "opt-inline",
    prompt:
      "At -O3 g++ inlines both functions and folds the whole of `main` down to a single call that prints a constant. What does the program print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        ["int total = 0;", "for (int i = 1; i <= 4; ++i) total += scale(square(i));", 'std::printf("%d\\n", total);'],
        ["int square(int x) { return x * x; }", "int scale(int x) { return 3 * x + 1; }"],
      ),
    },
    key: { kind: "output", expected: "94" },
    explanation:
      "Optimisation never changes what a correct program prints, so work it as written: the squares 1, 4, 9 and 16 become 4, 13, 28 and 49, which add to 94. g++ works that out at compile time and prints 94 directly.",
    hints: ["By the as-if rule, -O3 prints what -O0 prints.", "Square each i, then times 3 plus 1."],
  }),
  written({
    id: "ol-loop-size",
    concept: "cpp.optimisation-levels",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "opt-inline",
    prompt: [
      "This is g++ -O1's assembly for `int sum(const int* a, int n)`, which adds up `n` ints. How many instructions run each time round the loop, from the label `.L3` to the jump back to it?",
      "```\n" + ASM.sum["-O1"].join("\n") + "\n```",
    ].join("\n\n"),
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The loop is .L3 to jne .L3: add one int from the address in rax into edx, step rax on by 4 bytes, compare it with the end in rcx, and jump back if they differ. Four instructions per int.",
    hints: ["Find the jump that goes back to .L3.", "Labels are not instructions."],
  }),
  written({
    id: "ol-machine-model",
    concept: "cpp.optimisation-levels",
    mode: "reasoning",
    difficulty: 1,
    slot: "opt-inline",
    prompt: [
      "Write a tiny x86-64 machine for listings like g++'s. `run(listing, args)` takes a list of instruction strings and a list of int arguments, puts them in `edi`, `esi` and `edx` in order, sets every other register named to 0, runs the instructions from the top and returns `eax` when it reaches `ret`.",
      "It needs `mov d, s`, `add d, s`, `sub d, s` and `imul d, s`, where `d` is a register and `s` a register or a whole number, each in Intel order, destination first: `sub eax, edi` sets eax to eax minus edi.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "machine.py",
      starterCode: "def run(listing, args):\n    return 0\n",
      tests: `def test_square():
    expect_equal(run(["imul edi, edi", "mov eax, edi", "ret"], [7]), 49)


def test_two_arguments():
    expect_equal(run(["mov eax, edi", "sub eax, esi", "ret"], [10, 3]), 7)
    expect_equal(run(["mov eax, esi", "imul eax, 3", "add eax, edi", "ret"], [1, 4]), 13)


def test_numbers_and_three_arguments():
    expect_equal(run(["mov eax, 5", "add eax, edx", "ret"], [1, 2, 30]), 35)


def test_stops_at_ret():
    expect_equal(run(["mov eax, 1", "ret", "mov eax, 2", "ret"], []), 1)


def test_negative_numbers():
    expect_equal(run(["mov eax, -4", "imul eax, edi", "ret"], [6]), -24)
`,
    },
    solution: `def run(listing, args):
    regs = {"eax": 0, "edi": 0, "esi": 0, "edx": 0}
    for name, value in zip(["edi", "esi", "edx"], args):
        regs[name] = value

    def value(s):
        return regs[s] if s in regs else int(s)

    for line in listing:
        op, _, rest = line.partition(" ")
        if op == "ret":
            return regs["eax"]
        d, s = [p.strip() for p in rest.split(",")]
        if op == "mov":
            regs[d] = value(s)
        elif op == "add":
            regs[d] = regs[d] + value(s)
        elif op == "sub":
            regs[d] = regs[d] - value(s)
        elif op == "imul":
            regs[d] = regs[d] * value(s)
    return regs["eax"]
`,
    hints: [
      "Keep the registers in a dictionary.",
      "Split each line into the operation and its two operands.",
      "An operand that is not a register's name is a number.",
    ],
  }),
  written({
    id: "ol-fold-model",
    concept: "cpp.optimisation-levels",
    mode: "reasoning",
    difficulty: 1,
    slot: "opt-levels",
    prompt: [
      'Model constant folding. An expression is an int, a variable\'s name as a string, or a tuple `(op, left, right)` with `op` one of `"+"`, `"-"` and `"*"`.',
      "Define `fold(expr)`, which works out every part whose operands are all numbers, from the inside out, and leaves the rest as it is. Also fold `x * 0` and `0 * x` to `0`, `x * 1` and `1 * x` to `x`, and `x + 0` and `0 + x` to `x`, whatever `x` is.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "fold.py",
      starterCode: "def fold(expr):\n    return expr\n",
      tests: `def test_numbers_fold():
    expect_equal(fold(("*", 6, 7)), 42)
    expect_equal(fold(("+", ("*", 2, 3), ("-", 10, 4))), 12)


def test_variables_stay():
    expect_equal(fold(("+", "x", ("*", 2, 3))), ("+", "x", 6))
    expect_equal(fold("y"), "y")


def test_identities():
    expect_equal(fold(("*", "x", ("-", 3, 3))), 0)
    expect_equal(fold(("+", ("*", 1, "n"), 0)), "n")
    expect_equal(fold(("*", ("+", 0, "k"), ("-", 5, 4))), "k")


def test_subtraction_is_not_turned_round():
    expect_equal(fold(("-", 0, "x")), ("-", 0, "x"))
`,
    },
    solution: `def fold(expr):
    if not isinstance(expr, tuple):
        return expr
    op, left, right = expr
    left, right = fold(left), fold(right)
    if isinstance(left, int) and isinstance(right, int):
        if op == "+":
            return left + right
        if op == "-":
            return left - right
        return left * right
    if op == "*":
        if left == 0 or right == 0:
            return 0
        if left == 1:
            return right
        if right == 1:
            return left
    if op == "+":
        if left == 0:
            return right
        if right == 0:
            return left
    return (op, left, right)
`,
    hints: [
      "Fold both sides first, then look at what they became.",
      "Two numbers can be worked out at once.",
      "0 - x is not x: only + and * have the identities listed.",
    ],
  }),

  // Vectorisation and SIMD.
  written({
    id: "vc-ymm",
    concept: "cpp.vectorisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "vec-simd",
    prompt: "An AVX2 `ymm` register is 256 bits wide. How many 32-bit floats does one `vaddps` add at once?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["4", "16", "32"],
    explanation: "256 bits hold 256 / 32 = 8 floats, so one packed addition adds eight pairs at once.",
    hints: ["How many bits is a float?", "Divide the register's width by it."],
  }),
  written({
    id: "vc-xmm-doubles",
    concept: "cpp.vectorisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "vec-simd",
    prompt: "An `xmm` register is 128 bits wide. How many doubles does one `addpd`, add packed doubles, add at once?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "8", "1"],
    explanation: "A double is 64 bits, so 128 bits hold two. The same register holds four floats.",
    hints: ["How many bits is a double?", "Divide 128 by it."],
  }),
  written({
    id: "vc-packed",
    concept: "cpp.vectorisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "vec-simd",
    prompt:
      "A listing has `addss` in one loop and `addps` in another. Which of the two instructions adds four floats at once?",
    question: { kind: "word" },
    key: { kind: "word", expected: "addps" },
    wrong: ["addss", "addsd", "imul"],
    explanation:
      "addps is add packed singles: four floats in an xmm register at once. addss is add scalar single, one float; addsd adds one double.",
    hints: ["p for packed, s for scalar.", "The last letter says single or double."],
  }),
  written({
    id: "vc-associative",
    concept: "cpp.vectorisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "vec-reduce",
    prompt:
      "Without -ffast-math, GCC will not vectorise `for (i) s += a[i];` for floats, though it will for ints. Which property does float addition lack that vectorising the sum would need?",
    question: { kind: "word" },
    key: { kind: "word", expected: "associativity", accept: ["associative", "it is not associative"] },
    wrong: ["commutativity", "commutative", "closure"],
    explanation:
      "Vectorising adds in four lanes and combines them at the end, a different grouping of the same additions. Float addition rounds, so (a + b) + c can differ from a + (b + c): it is commutative but not associative.",
    hints: ["Swapping two floats gives the same sum.", "Regrouping three may not."],
  }),
  written({
    id: "vc-restrict",
    concept: "cpp.vectorisation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "vec-simd",
    prompt:
      "`void add(float* out, const float* a, int n)` might be given pointers into the same array, so GCC must check before vectorising its loop. Which keyword, spelt `__restrict` in g++, promises the pointers never overlap?",
    question: { kind: "word" },
    key: { kind: "word", expected: "restrict", accept: ["__restrict", "__restrict__"] },
    wrong: ["const", "volatile", "noexcept"],
    explanation:
      "restrict, written __restrict in C++ with g++, promises that nothing reached through one pointer is reached through another, so writes to out cannot change what later reads of a see. const promises only that this function will not write through a.",
    hints: ["The keyword comes from C99.", "const says nothing about overlap."],
  }),
  written({
    id: "vc-report",
    concept: "cpp.vectorisation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "vec-reduce",
    prompt: "Which g++ flag makes it report each loop it vectorised, with the file and line?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-fopt-info-vec", accept: ["-fopt-info-vec-optimized", "-fopt-info"] },
    wrong: ["-Wall", "-march=native", "-ftree-vectorize"],
    explanation:
      "-fopt-info-vec prints a note such as loop vectorized using 16 byte vectors for each loop it vectorised. -ftree-vectorize turns vectorisation on without reporting; -march=native allows wider instructions.",
    hints: ["It is an -f flag about optimisation info.", "It ends with the word for vectorisation."],
  }),
  written({
    id: "vc-tail",
    concept: "cpp.vectorisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "vec-simd",
    prompt:
      "A loop over `n = 1003` floats is vectorised with AVX2, eight floats a pass. How many floats are left for the scalar tail loop to handle one at a time?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    check: "1003 % 8",
    explanation:
      "The vector loop runs 125 passes, 1,000 floats; the 1003 − 1000 = 3 left over are added one at a time.",
    hints: ["How many whole groups of 8 fit in 1003?", "The tail is the remainder."],
  }),
  written({
    id: "vc-lanes-program",
    concept: "cpp.vectorisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "vec-reduce",
    prompt: "This program adds up an array the way a vectorised loop does, in four lanes. What does it print?",
    question: {
      kind: "output",
      lang: "cpp",
      code: cppMain(
        ["cstdio"],
        [
          "int a[10] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};",
          "int lane[4] = {0, 0, 0, 0};",
          "int i = 0;",
          "for (; i + 4 <= 10; i += 4)",
          "    for (int k = 0; k < 4; ++k) lane[k] += a[i + k];",
          "int total = lane[0] + lane[1] + lane[2] + lane[3];",
          "for (; i < 10; ++i) total += a[i];",
          'std::printf("%d %d %d %d %d\\n", lane[0], lane[1], lane[2], lane[3], total);',
        ],
      ),
    },
    key: { kind: "output", expected: "6 8 10 12 55" },
    explanation:
      "The vector part takes two groups of four, 1 to 4 and 5 to 8: lane 0 gets 1 + 5, lane 1 gets 2 + 6, and so on, giving 6, 8, 10 and 12, which add to 36. The tail adds 9 and 10 one at a time: 55.",
    hints: ["How many whole groups of four are there?", "The last two elements go to the tail, not to a lane."],
  }),
  written({
    id: "vc-lanes-model",
    concept: "cpp.vectorisation",
    mode: "reasoning",
    difficulty: 1,
    slot: "vec-reduce",
    prompt: [
      "Write `lane_sum(xs, width)`, which adds up a list of floats as a vectorised loop with `width` lanes does. The vector part takes the elements in whole groups of `width`: element `i` of each group is added into lane `i`, each lane starting at `0.0`. Then the lanes are added together, lane 0 first, starting from `0.0`, and finally the elements left over at the end are added one at a time, in order.",
      "With floats the answer can differ from adding left to right in a loop. (Python's own `sum` is cleverer than either: since Python 3.12 it corrects for rounding as it goes.)",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "lanes.py",
      starterCode:
        "def lane_sum(xs, width):\n    total = 0.0\n    for x in xs:\n        total += x\n    return total\n",
      tests: `def test_whole_numbers_match_sum():
    expect_equal(lane_sum([1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0], 4), 55.0)


def test_a_different_order_a_different_sum():
    xs = [1e16, 1.0, -1e16, 1.0]
    left_to_right = 0.0
    for x in xs:
        left_to_right += x
    expect_equal(left_to_right, 1.0)
    expect_equal(lane_sum(xs, 2), 2.0)


def test_the_tail_is_added_last():
    expect_equal(lane_sum([1e16, -1e16, 1.0], 2), 1.0)
    expect_equal(lane_sum([3.0, 1e16, 1.0, -1e16, 1.0], 2), 5.0)


def test_shorter_than_a_group():
    expect_equal(lane_sum([0.5, 0.25], 4), 0.75)
    expect_equal(lane_sum([], 8), 0.0)
`,
    },
    solution: `def lane_sum(xs, width):
    whole = len(xs) - len(xs) % width
    lanes = [0.0] * width
    for i in range(whole):
        lanes[i % width] += xs[i]
    total = 0.0
    for lane in lanes:
        total += lane
    for x in xs[whole:]:
        total += x
    return total
`,
    hints: [
      "The vector part covers len(xs) - len(xs) % width elements.",
      "Element i of the vector part goes into lane i % width.",
      "Add the lanes in order, then the leftovers in order.",
    ],
  }),
];
