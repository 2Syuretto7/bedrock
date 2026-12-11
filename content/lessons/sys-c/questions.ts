import "server-only";
import { written } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given. */
const main = (body: string, before = "") =>
  `#include <stdio.h>\n\n${before}int main(void) {\n${body
    .replace(/\n$/, "")
    .split("\n")
    .map((l) => (l ? `    ${l}` : ""))
    .join("\n")}\n    return 0;\n}\n`;

/** The questions written for C: types and arrays, each served as written. */
export const questions = [
  // C programs and their types.
  written({
    id: "c-divide",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: { kind: "output", lang: "c", code: main('printf("%d %d %d\\n", 23 / 4, 23 % 4, -23 / 4);\n') },
    key: { kind: "output", expected: "5 3 -5" },
    wrong: ["5 3 -6", "5.75 3 -5.75", "5 3 5"],
    explanation:
      "Between two ints, / drops the fraction towards zero: 23 / 4 is 5 and −23 / 4 is −5, not −6 as Python's // would give. 23 % 4 is what is left over, 3.",
    hints: ["Both sides of each / are ints, so the answer is an int.", "C drops the fraction towards zero."],
  }),
  written({
    id: "c-unsigned-wrap",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('unsigned char c = 250;\nc = c + 10;\nunsigned int u = 0;\nu = u - 1;\nprintf("%d %u\\n", c, u);\n'),
    },
    key: { kind: "output", expected: "4 4294967295" },
    wrong: ["260 -1", "4 -1", "260 4294967295"],
    explanation:
      "Unsigned types wrap round. An unsigned char is one byte, so 260 is kept modulo 256, which is 4. An unsigned int is four bytes, so 0 − 1 wraps to 2 to the 32, minus 1, which is 4294967295.",
    hints: ["How many bytes does each type take?", "Unsigned arithmetic is done modulo 2 to the number of bits."],
  }),
  written({
    id: "c-ub",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "c-types",
    prompt:
      "A C program adds 1 to an `int` that already holds the largest value an int can hold. What does the C standard call what happens next?",
    question: { kind: "word" },
    key: { kind: "word", expected: "undefined behaviour", accept: ["undefined behavior", "ub"] },
    wrong: ["wrapping", "overflow error", "saturation"],
    explanation:
      "Unsigned types wrap round, but a signed type that overflows is undefined behaviour: the standard says nothing about what happens, the compiler may assume it never does, and the program may then do anything at all.",
    hints: ["The int is signed, not unsigned.", "The standard leaves what happens undefined."],
  }),
  written({
    id: "c-compiler",
    concept: "sys.c-basics",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "c-types",
    prompt:
      "Which kind of program, such as gcc, turns a whole C program into the processor's own instructions before it runs?",
    question: { kind: "word" },
    key: { kind: "word", expected: "compiler", accept: ["a compiler", "c compiler"] },
    wrong: ["interpreter", "shell", "kernel"],
    explanation:
      "A compiler translates the whole program, checking every type on the way, before it runs. Python's interpreter works the other way, reading and running a program as it goes.",
    hints: ["It is not Python's way of running a program.", "gcc is the GNU C ..."],
  }),
  written({
    id: "c-mixed",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('int a = 7, b = 2;\ndouble x = a / b;\ndouble y = (double) a / b;\nprintf("%.1f %.1f\\n", x, y);\n'),
    },
    key: { kind: "output", expected: "3.0 3.5" },
    explanation:
      "a / b divides two ints, giving 3, and only then is the 3 stored in a double, as 3.0. (double) a turns a into 7.0 first, so the division is between a double and an int and is exact: 3.5. %.1f prints one decimal place.",
    hints: [
      "The type of a division is fixed by the types of its two sides, not by where the answer goes.",
      "(double) a converts a before the division.",
    ],
  }),
  written({
    id: "c-sign-compare",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "c-types",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int n = -1;\nunsigned int m = 1;\nif (n < m) {\n    printf("less\\n");\n} else {\n    printf("not less\\n");\n}\n',
      ),
    },
    key: { kind: "output", expected: "not less" },
    explanation:
      "To compare an int with an unsigned int, C first turns the int unsigned. −1's 32 bits are all ones, which read unsigned are 4294967295, and that is not less than 1.",
    hints: ["Before comparing, C makes both sides the same type.", "What is −1 read as an unsigned int?"],
  }),
  written({
    id: "c-write-divide",
    concept: "sys.c-basics",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "c-types",
    prompt:
      "Define `c_div(a, b)` and `c_mod(a, b)` that give what C's `/` and `%` give for two ints, `b` not 0: the quotient with its fraction dropped towards zero, and the remainder with the sign of `a`, so that `c_div(a, b) * b + c_mod(a, b) == a`. Then print `c_div(-17, 5)` and `c_mod(-17, 5)` on one line.",
    question: {
      kind: "code",
      fileName: "c_division.py",
      starterCode: "def c_div(a, b):\n    return a // b\n\n\ndef c_mod(a, b):\n    return a % b\n",
      tests: `def test_same_signs():
    expect_equal(c_div(17, 5), 3)
    expect_equal(c_mod(17, 5), 2)
    expect_equal(c_div(-17, -5), 3)
    expect_equal(c_mod(-17, -5), -2)


def test_opposite_signs():
    expect_equal(c_div(-7, 2), -3)
    expect_equal(c_mod(-7, 2), -1)
    expect_equal(c_div(7, -2), -3)
    expect_equal(c_mod(7, -2), 1)


def test_rule():
    for a in range(-20, 21):
        for b in [-7, -3, -1, 1, 2, 5]:
            expect_equal(c_div(a, b) * b + c_mod(a, b), a)
            expect_equal(abs(c_mod(a, b)) < abs(b), True)


def test_program():
    expect_equal(output(), "-3 -2\\n")
`,
    },
    solution: `def c_div(a, b):
    q = abs(a) // abs(b)
    if (a < 0) != (b < 0):
        q = -q
    return q


def c_mod(a, b):
    return a - c_div(a, b) * b


print(c_div(-17, 5), c_mod(-17, 5))
`,
    hints: [
      "Divide the sizes, abs(a) // abs(b), then give the answer a minus sign when exactly one of a and b is negative.",
      "The remainder follows from the rule: a − c_div(a, b) × b.",
    ],
  }),

  // Arrays and strings.
  written({
    id: "c-sizeof",
    concept: "sys.c-arrays",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "c-arrays",
    prompt: "On 64-bit Linux, where an int is 4 bytes, what is `sizeof xs` after `int xs[10];`?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    wrong: ["10", "80", "4"],
    explanation:
      "sizeof gives a size in bytes, not a count of elements. Ten ints of 4 bytes each take 40 bytes. The length is sizeof xs / sizeof xs[0], which is 10.",
    hints: ["sizeof counts bytes.", "How many bytes do ten ints take?"],
    check: "10 * 4",
  }),
  written({
    id: "c-length-idiom",
    concept: "sys.c-arrays",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "c-arrays",
    prompt:
      "On 64-bit Linux, a `long` is 8 bytes. What is `sizeof xs / sizeof xs[0]` after `long xs[] = {3, 1, 4, 1, 5, 9};`?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["48", "8", "5"],
    explanation:
      "sizeof xs is the whole array's bytes, 6 × 8 = 48, and sizeof xs[0] is one element's, 8. Their quotient is the number of elements, 6, which is how C finds an array's length where the array is declared.",
    hints: ["sizeof gives bytes.", "Divide the array's bytes by one element's bytes."],
    check: "(6 * 8) // 8",
  }),
  written({
    id: "c-best",
    concept: "sys.c-arrays",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "c-arrays",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        'int xs[] = {3, 1, 4, 1, 5, 9};\nint n = sizeof xs / sizeof xs[0];\nint best = 0;\nfor (int i = 1; i < n; i++) {\n    if (xs[i] > xs[best]) {\n        best = i;\n    }\n}\nprintf("%d %d\\n", n, best);\n',
      ),
    },
    key: { kind: "output", expected: "6 5" },
    explanation:
      "The array has 24 bytes and an int has 4, so n is 6. The loop keeps the index of the largest element seen so far, and the largest, 9, is at index 5.",
    hints: ["sizeof xs / sizeof xs[0] is the number of elements.", "best is an index, not a value."],
  }),
  written({
    id: "c-char",
    concept: "sys.c-arrays",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "c-strings",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main("char c = 'a' + 2;\nprintf(\"%c %d %c\\n\", c, c, c - 32);\n"),
    },
    key: { kind: "output", expected: "c 99 C" },
    wrong: ["c 99 c", "99 c C", "b 98 B"],
    explanation:
      "A char is a small integer: 'a' is 97, so c is 99, which %c prints as c and %d as 99. Each capital letter's code is 32 below its small letter's, so c − 32 is 67, which is C.",
    hints: ["'a' is 97.", "%c prints a number as the character with that code, and %d as the number."],
  }),
  written({
    id: "c-string-len",
    concept: "sys.c-arrays",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "c-strings",
    prompt: 'How many bytes does `char s[] = "Bedrock";` set aside?',
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["7", "9", "14"],
    explanation:
      "The array holds the seven bytes of the text and the zero byte after them that marks its end: 8 bytes. strlen would give 7, the bytes before the zero.",
    hints: ["Every C string ends with one more byte.", "That byte is the zero that marks the end."],
    check: 'len(b"Bedrock") + 1',
  }),
  written({
    id: "c-string-cut",
    concept: "sys.c-arrays",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "c-strings",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('char word[] = "systems";\nword[3] = \'\\0\';\nprintf("%s %zu\\n", word, sizeof word);\n'),
    },
    key: { kind: "output", expected: "sys 8" },
    wrong: ["sys 3", "systems 8", "sys 7"],
    explanation:
      "%s prints bytes up to the first zero, and word[3] is now zero, so it prints sys. The array is still the 8 bytes it was declared with, seven letters and a zero, so sizeof word is 8.",
    hints: ["Where does %s stop?", "Does changing a byte change the array's size?"],
  }),
  written({
    id: "c-string-sum",
    concept: "sys.c-arrays",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "c-strings",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main(
        "char s[] = \"bad\";\nint n = 0;\nfor (int i = 0; s[i] != '\\0'; i++) {\n    n += s[i] - 'a';\n}\nprintf(\"%d %zu\\n\", n, sizeof s);\n",
      ),
    },
    key: { kind: "output", expected: "4 4" },
    explanation:
      "s[i] − 'a' is each letter's place in the alphabet from 0: b is 1, a is 0 and d is 3, so n is 4. The loop stops at the zero byte. sizeof s counts every byte of the array, the zero included: 3 letters and the zero make 4.",
    hints: ["'a' − 'a' is 0, 'b' − 'a' is 1, and so on.", "Does sizeof count the zero byte?"],
  }),
  written({
    id: "c-write-string",
    concept: "sys.c-arrays",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "c-strings",
    prompt:
      'Memory is modelled as a `bytearray`, and an address as an index into it. Define `read_c_string(memory, address)` that returns the text of the C string that starts at `address`: its bytes up to, not including, the next zero byte, decoded as UTF-8. Then print `read_c_string(bytearray(b"\\x00hi\\x00there\\x00"), 4)`.',
    question: {
      kind: "code",
      fileName: "c_string.py",
      starterCode: 'def read_c_string(memory, address):\n    return ""\n',
      tests: `def test_examples():
    memory = bytearray(b"cat\\x00dog\\x00")
    expect_equal(read_c_string(memory, 0), "cat")
    expect_equal(read_c_string(memory, 4), "dog")
    expect_equal(read_c_string(memory, 1), "at")


def test_empty():
    expect_equal(read_c_string(bytearray(b"\\x00\\x00"), 0), "")


def test_utf8():
    memory = bytearray("café".encode() + b"\\x00")
    expect_equal(read_c_string(memory, 0), "café")


def test_program():
    expect_equal(output(), "there\\n")
`,
    },
    solution: `def read_c_string(memory, address):
    end = address
    while memory[end] != 0:
        end += 1
    return memory[address:end].decode()


print(read_c_string(bytearray(b"\\x00hi\\x00there\\x00"), 4))
`,
    hints: [
      "Walk forward from the address until the byte there is 0.",
      "Slice out the bytes from the start up to that point, and decode them.",
    ],
  }),
];
