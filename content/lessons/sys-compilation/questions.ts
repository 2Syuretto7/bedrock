import "server-only";
import { written } from "@/engine/learn/items";

/** A C program's main, with stdio included, around the lines given, after any declarations. */
const main = (body: string, before = "") =>
  `#include <stdio.h>\n\n${before}int main(void) {\n${body
    .replace(/\n$/, "")
    .split("\n")
    .map((l) => (l ? `    ${l}` : ""))
    .join("\n")}\n    return 0;\n}\n`;

const fenced = (code: string, lang = "c") => "```" + lang + "\n" + code.replace(/\n$/, "") + "\n```";

/** The questions written for Compiling and linking, each served as written. */
export const questions = [
  // From source to program.
  written({
    id: "cp-stage",
    concept: "sys.compilation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cp-steps",
    prompt:
      "Which step of building a C program replaces each `#include` line with the text of its file and each macro with its text, before any C is compiled?",
    question: { kind: "word" },
    key: { kind: "word", expected: "preprocessing", accept: ["preprocessor", "preprocess", "the preprocessor"] },
    wrong: ["compiling", "assembling", "linking"],
    explanation:
      "The preprocessor works on the text alone: it pastes in included files and replaces macros, and only then is the result compiled to assembly, assembled into an object file and linked.",
    hints: ["It comes first, before compiling.", "It works on the program's text, knowing nothing of C's types."],
  }),
  written({
    id: "cp-flag-c",
    concept: "sys.compilation",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cp-steps",
    prompt: "Which gcc option compiles and assembles a file into an object file, `util.o`, and stops before linking?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-c" },
    wrong: ["-o", "-E", "-S"],
    explanation:
      "gcc -c util.c stops after assembling, leaving util.o. -E stops after preprocessing, -S after compiling to assembly, and -o names the file gcc writes.",
    hints: ["The letter stands for compile.", "-o only names the output file."],
  }),
  written({
    id: "cp-flag-e",
    concept: "sys.compilation",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cp-steps",
    prompt: "Which gcc option runs only the preprocessor and prints the text it produces?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-E" },
    wrong: ["-c", "-S", "-g"],
    explanation:
      "gcc -E main.c prints main.c after the preprocessor: every included header pasted in and every macro replaced. -S stops after compiling to assembly, -c after assembling, and -g adds debugging information.",
    hints: ["It stops at the very first step.", "Its letter is a capital."],
  }),
  written({
    id: "cp-declaration",
    concept: "sys.compilation",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cp-macros",
    prompt:
      "What is `int square(int x);` called, a line that gives a function's name, return type and parameters but not its body, so other files can call it?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "declaration",
      accept: ["prototype", "function prototype", "function declaration", "a declaration"],
    },
    wrong: ["definition", "macro", "header"],
    explanation:
      "A declaration tells the compiler a function exists and how to call it; its definition, with the body, is in exactly one .c file. Headers are files of declarations that other files include.",
    hints: ["It ends with a semicolon instead of a body.", "The body is the definition."],
  }),
  written({
    id: "cp-define",
    concept: "sys.compilation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cp-macros",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('printf("%d\\n", AREA - WIDTH);\n', "#define WIDTH 8\n#define AREA (WIDTH * WIDTH)\n\n"),
    },
    key: { kind: "output", expected: "56" },
    wrong: ["0", "64", "8"],
    explanation:
      "The preprocessor replaces AREA by (WIDTH * WIDTH) and each WIDTH by 8, so the compiler sees (8 * 8) - 8, which is 56.",
    hints: ["Replace each macro by its text, then work it out.", "AREA's brackets keep it together."],
  }),
  written({
    id: "cp-macro-trap",
    concept: "sys.compilation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cp-macros",
    prompt: "What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: main('printf("%d\\n", SQUARE(2 + 3));\n', "#define SQUARE(x) x * x\n\n"),
    },
    key: { kind: "output", expected: "11" },
    explanation:
      "A macro's argument is pasted in as text, not worked out first. SQUARE(2 + 3) becomes 2 + 3 * 2 + 3, and * comes before +, so it is 2 + 6 + 3 = 11, not 25. Brackets round each x, and round the whole, would fix it.",
    hints: ["Paste 2 + 3 in place of each x, exactly as written.", "Then remember that * comes before +."],
  }),
  written({
    id: "cp-include-size",
    concept: "sys.compilation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cp-macros",
    prompt: `A header \`config.h\` holds the line \`#define LIMIT 10\`. On 64-bit Linux, what is \`sizeof xs\` in this file?\n\n${fenced('#include "config.h"\n\nint xs[LIMIT * 2 + 1];\n')}`,
    question: { kind: "number" },
    key: { kind: "number", value: 84 },
    explanation:
      "The #include pastes in the header, so LIMIT is defined, and the array's length becomes 10 * 2 + 1 = 21 before compiling. 21 ints of 4 bytes take 84 bytes.",
    hints: ["What does LIMIT * 2 + 1 come to?", "sizeof gives bytes, and an int is 4."],
    check: "(10 * 2 + 1) * 4",
  }),
  written({
    id: "cp-write-expand",
    concept: "sys.compilation",
    mode: "reasoning",
    difficulty: 1,
    slot: "cp-macros",
    prompt:
      'The preprocessor replaces each macro defined with `#define NAME text` wherever NAME appears as a whole word, but never inside a string in double quotes. Define `expand(line, macros)`, which does this for one line and a dictionary of macros, such as `{"N": "4"}`, with no macro\'s text naming another macro. Then print `expand(\'printf("N=%d", N * NN + N);\', {"N": "4", "NN": "16"})`.',
    question: {
      kind: "code",
      fileName: "expand.py",
      starterCode: "def expand(line, macros):\n    return line\n",
      tests: `def test_whole_words():
    expect_equal(expand("int xs[N];", {"N": "4"}), "int xs[4];")
    expect_equal(expand("NAME + N2 + N", {"N": "1"}), "NAME + N2 + 1")


def test_strings_untouched():
    expect_equal(expand('puts("N"); N;', {"N": "7"}), 'puts("N"); 7;')


def test_several():
    expect_equal(expand("W * H", {"W": "(3)", "H": "(5)"}), "(3) * (5)")


def test_program():
    expect_equal(output(), 'printf("N=%d", 4 * 16 + 4);\\n')
`,
    },
    solution: `def expand(line, macros):
    out = ""
    word = ""
    in_string = False
    for c in line + " ":
        if not in_string and (c.isalnum() or c == "_"):
            word += c
            continue
        out += macros.get(word, word)
        word = ""
        if c == '"':
            in_string = not in_string
        out += c
    return out[:-1]


print(expand('printf("N=%d", N * NN + N);', {"N": "4", "NN": "16"}))
`,
    hints: [
      "Build up each word of letters, digits and underscores, and look it up when it ends.",
      "Keep a flag that says whether you are inside a string, flipped at each double quote.",
    ],
  }),

  // Linking.
  written({
    id: "ln-undefined",
    concept: "sys.linking",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ln-symbols",
    prompt:
      "A program calls `cube`, declared in a header it includes, but no file being built defines it. Every file compiles. Which step then fails, with an error that says `undefined reference` to `cube`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "linking", accept: ["link", "the linker", "linker"] },
    wrong: ["compiling", "preprocessing", "running"],
    explanation:
      "The declaration is enough to compile the call, so every object file is made. Only the linker, matching each name a file uses with a definition, finds that cube is defined nowhere.",
    hints: ["The declaration lets the call compile.", "Which step looks for the definition?"],
  }),
  written({
    id: "ln-nm-u",
    concept: "sys.linking",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ln-symbols",
    prompt: "In what `nm main.o` lists, which letter marks a symbol that main.o uses but does not define?",
    question: { kind: "word" },
    key: { kind: "word", expected: "U" },
    wrong: ["T", "D", "B"],
    explanation:
      "U marks a name used here but not defined here, so it must be defined in another object file or a library. T is a function defined here, D a global defined with a value, and B a global that starts at zero.",
    hints: ["Think of the word for a name with no definition in this file.", "T marks a function defined in the file."],
  }),
  written({
    id: "ln-nm-t",
    concept: "sys.linking",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ln-symbols",
    prompt: "In what `nm util.o` lists, which letter marks a function that util.c defines and other files can call?",
    question: { kind: "word" },
    key: { kind: "word", expected: "T" },
    wrong: ["U", "D", "B"],
    explanation:
      "T is for text, the part of an object file that holds machine code: a function defined here. A small t is a static function, which other files cannot call; U is a name used but defined elsewhere.",
    hints: ["Machine code is kept in the text section.", "A capital letter means other files can see it."],
  }),
  written({
    id: "ln-static",
    concept: "sys.linking",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ln-symbols",
    prompt:
      "Which keyword, written before a function or a global variable, keeps its name inside its own file, so that two files can each have one of the same name?",
    question: { kind: "word" },
    key: { kind: "word", expected: "static" },
    wrong: ["extern", "const", "inline"],
    explanation:
      "A static function or global is local to its file: nm lists it with a small letter, and the linker never matches it with a name in another file, so two files' static helpers never clash.",
    hints: ["nm lists such a name with a small letter.", "It is the opposite of extern."],
  }),
  written({
    id: "ln-extern",
    concept: "sys.linking",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ln-symbols",
    prompt: "Which keyword declares a global variable that another file defines, without defining it here?",
    question: { kind: "word" },
    key: { kind: "word", expected: "extern" },
    wrong: ["static", "const", "global"],
    explanation:
      "extern int total; says that total is an int defined in some other file. nm lists it as U in this file, and the linker matches it with the one definition, int total = 5; elsewhere.",
    hints: ["It says the variable is outside this file.", "nm shows it as U here."],
  }),
  written({
    id: "ln-lm",
    concept: "sys.linking",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ln-libraries",
    prompt: "Which gcc option links the maths library, libm, so that a program can call `sqrt` and `sin`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-lm" },
    wrong: ["-m", "-O2", "-math"],
    explanation:
      "-l followed by a name links the library lib<name>, so -lm links libm, where sqrt and sin are defined. It goes after the files that use it: gcc main.c -lm.",
    hints: ["-l followed by the library's name, without lib.", "The library is libm."],
  }),
  written({
    id: "ln-multiple",
    concept: "sys.linking",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ln-symbols",
    prompt: `Each of these two files compiles on its own. Linked together, with a main that calls \`count\`, the linker stops with an error. Its error has the form \`____ of count\`, with the name in quotes. What two words fill the gap?\n\n${fenced("// a.c\nint count(void) {\n    return 1;\n}\n\n// b.c\nint count(void) {\n    return 2;\n}\n")}`,
    question: { kind: "word" },
    key: { kind: "word", expected: "multiple definition", accept: ["multiple definitions", "duplicate definition"] },
    explanation:
      "Both object files define the symbol count, listed T in each, and the linker must match each use with exactly one definition, so it stops with multiple definition of count. Making one of them static would keep it to its own file.",
    hints: ["What does nm list for count in each file?", "The linker needs exactly one definition of each name."],
  }),
  written({
    id: "ln-count-u",
    concept: "sys.linking",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ln-symbols",
    prompt: `\`shapes.h\` declares \`int area(int w, int h);\` and \`int perimeter(int w, int h);\`. After \`gcc -c main.c\`, how many symbols does \`nm main.o\` list with the letter U?\n\n${fenced('#include <stdio.h>\n#include "shapes.h"\n\nstatic int twice(int x) {\n    return 2 * x;\n}\n\nint main(void) {\n    printf("%d %d\\n", area(2, 3), twice(perimeter(2, 3)));\n    printf("%d\\n", area(4, 4));\n    return 0;\n}\n')}`,
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "main.o uses three names it does not define: area, perimeter and printf, each listed once however often it is called. main is defined here, T, and twice is a static function defined here, t.",
    hints: ["Count names, not calls.", "A function defined in the file, static or not, is not U."],
    check: 'len({"area", "perimeter", "printf"})',
  }),
  written({
    id: "ln-copied",
    concept: "sys.linking",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ln-libraries",
    prompt:
      "A static library `libgeo.a` holds five object files: `point.o`, `line.o`, `circle.o`, `poly.o` and `mesh.o`. A program calls functions defined in `circle.o` and `poly.o`, and those use nothing from the library. How many of the library's object files does the linker copy into the program?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "A static library is a bundle of object files, and the linker copies in only those that define a name the program still needs: circle.o and poly.o. The other three add nothing, so they are left out.",
    hints: [
      "The linker copies object files, not the whole library.",
      "Which object files define a name the program uses?",
    ],
    check: 'len({"circle.o", "poly.o"})',
  }),
  written({
    id: "ln-write-link",
    concept: "sys.linking",
    mode: "reasoning",
    difficulty: 1,
    slot: "ln-symbols",
    prompt:
      'A linker matches each name an object file uses with the one file that defines it. Object files are given as a dictionary from a file\'s name to a dictionary with the lists `"defines"` and `"uses"`. Define `link(objects)`, which raises `ValueError("multiple definition of NAME")` for a name two files define, and otherwise returns the sorted list of names that some file uses and no file defines. Then print `link({"main.o": {"defines": ["main"], "uses": ["area", "printf"]}, "geo.o": {"defines": ["area", "edge"], "uses": ["sqrt"]}})`.',
    question: {
      kind: "code",
      fileName: "linker.py",
      starterCode: "def link(objects):\n    return []\n",
      tests: `def test_all_defined():
    objects = {"a.o": {"defines": ["main"], "uses": ["f"]}, "b.o": {"defines": ["f"], "uses": []}}
    expect_equal(link(objects), [])


def test_undefined():
    objects = {"a.o": {"defines": ["main"], "uses": ["g", "f", "g"]}, "b.o": {"defines": ["f"], "uses": ["h"]}}
    expect_equal(link(objects), ["g", "h"])


def test_multiple():
    objects = {"a.o": {"defines": ["f"], "uses": []}, "b.o": {"defines": ["f"], "uses": []}}
    try:
        link(objects)
    except ValueError as e:
        expect_equal(str(e), "multiple definition of f")
    else:
        expect_equal("ValueError", "no error")


def test_program():
    expect_equal(output(), "['printf', 'sqrt']\\n")
`,
    },
    solution: `def link(objects):
    defined = set()
    used = set()
    for symbols in objects.values():
        for name in symbols["defines"]:
            if name in defined:
                raise ValueError(f"multiple definition of {name}")
            defined.add(name)
        used.update(symbols["uses"])
    return sorted(used - defined)


print(link({"main.o": {"defines": ["main"], "uses": ["area", "printf"]}, "geo.o": {"defines": ["area", "edge"], "uses": ["sqrt"]}}))
`,
    hints: [
      "Gather every defined name in one set, and every used name in another.",
      "A name already in the defined set when you meet it again is defined twice.",
    ],
  }),
];
