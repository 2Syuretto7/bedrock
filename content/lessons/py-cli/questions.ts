import "server-only";
import { output, program, word } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const REPEAT = (times: string) =>
  lines([
    "import argparse",
    "",
    "parser = argparse.ArgumentParser()",
    'parser.add_argument("word")',
    `parser.add_argument("--times"${times}, default=1)`,
    "args = parser.parse_args()",
    "print(args.word * args.times)",
  ]);

/** The questions written for Programs with a command line, each served as written. */
export const questions = [
  // sys.argv.
  written({
    id: "cl-argv-len",
    concept: "py.argv",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cl-argv",
    ...output(lines(["import sys", "", "print(len(sys.argv))"]), "4", {
      command: "python3 count.py a b c",
      explanation: "sys.argv holds the program's path, count.py, and then the three words after it: 4 items.",
      hints: ["Is the program's own name in sys.argv?"],
    }),
    wrong: ["3", "1", "5"],
  }),
  written({
    id: "cl-argv-join",
    concept: "py.argv",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cl-strings",
    ...output(lines(["import sys", "", "print(sys.argv[1] + sys.argv[2])"]), "23", {
      command: "python3 add.py 2 3",
      explanation: "Every item of sys.argv is a string, so + joins the strings 2 and 3 into 23.",
      hints: ["What type is each item of sys.argv?"],
    }),
    wrong: ["5", "2 3", "6"],
  }),
  written({
    id: "cl-argv-zero",
    concept: "py.argv",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cl-argv",
    ...output(lines(["import sys", "", "print(sys.argv[0])"]), "show.py", {
      command: "python3 show.py x",
      explanation:
        "sys.argv[0] is the program's path as it was typed after python3, here show.py. python3 itself is not in the list.",
      hints: ["Which word of the command line is first in sys.argv?"],
    }),
    wrong: ["python3", "x", "show"],
  }),
  written({
    id: "cl-argv-quotes",
    concept: "py.argv",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "cl-argv",
    ...output(lines(["import sys", "", "print(sys.argv[1:])"]), "['Asha Raja', '7']", {
      command: 'python3 show.py "Asha Raja" 7',
      explanation:
        "The quotes keep Asha Raja together as one word, and the shell drops them. 7 comes in as a string, like every word.",
      hints: ["How many words does the shell see after show.py?", "Is 7 an int or a string in sys.argv?"],
    }),
    wrong: [`['"Asha', 'Raja"', '7']`, "['Asha', 'Raja', '7']", "['Asha Raja', 7]"],
  }),
  written({
    id: "cl-argv-index",
    concept: "py.argv",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cl-strings",
    ...word("This program stops with an error. Type its name.", "IndexError", {
      code: lines(["import sys", "", "name = sys.argv[1]", "count = sys.argv[2]", "print(name, count)"]),
      command: "python3 show.py one",
      run: "error",
      explanation:
        "sys.argv is ['show.py', 'one'], two items, so sys.argv[2] is past the end of the list: IndexError, before anything is printed.",
      hints: ["How many items does sys.argv have here?"],
    }),
    wrong: ["KeyError", "ValueError", "TypeError"],
  }),
  written({
    id: "cl-argv-total",
    concept: "py.argv",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "cl-strings",
    ...output(
      lines(["import sys", "", "total = 0", "for word in sys.argv[1:]:", "    total += int(word)", "print(total)"]),
      "20",
      {
        command: "python3 total.py 4 10 6",
        explanation: "The loop skips the program's name and turns each of 4, 10 and 6 into an int: 20.",
        hints: ["Which items does sys.argv[1:] leave out?"],
      },
    ),
  }),
  written({
    id: "cl-argv-flag",
    concept: "py.argv",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cl-strings",
    ...output(
      lines([
        "import sys",
        "",
        'shout = "--shout" in sys.argv',
        "for word in sys.argv[1:]:",
        '    if not word.startswith("--"):',
        "        print(word.upper() if shout else word)",
      ]),
      "ASHA\nRAVI",
      {
        command: "python3 hi.py asha --shout ravi",
        explanation:
          "--shout is somewhere in sys.argv, so shout is True for every name, even asha, which comes before it. The loop skips --shout itself and prints each name in capitals.",
        hints: ["Is shout worked out before the loop or for each word?", "Which words does the if skip?"],
      },
    ),
  }),
  written({
    id: "cl-write-split",
    concept: "py.argv",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cl-argv",
    ...program(
      "Define `split_args(words)` for a list of command line words, such as `sys.argv[1:]`. It returns a pair `(positional, flags)`: `positional` is a list of the words that do not start with `--`, in order, and `flags` a list of the words that do, without their two dashes, in order and each once. A word that is exactly `--` is in neither: every word after it is positional, even one that starts with `--`, as most programs read it.",
      {
        fileName: "args.py",
        starterCode: `def split_args(words):
    return words, []
`,
        tests: `def test_plain_words():
    expect_equal(split_args(["a.txt", "b.txt"]), (["a.txt", "b.txt"], []))


def test_flags_anywhere():
    expect_equal(split_args(["--quiet", "a.txt", "--count"]), (["a.txt"], ["quiet", "count"]))
    expect_equal(split_args(["--all", "x", "--all"]), (["x"], ["all"]))


def test_double_dash_ends_the_flags():
    expect_equal(split_args(["--all", "--", "--odd-name.txt", "x"]), (["--odd-name.txt", "x"], ["all"]))


def test_nothing():
    expect_equal(split_args([]), ([], []))
`,
      },
      `def split_args(words):
    positional = []
    flags = []
    ended = False
    for word in words:
        if ended:
            positional.append(word)
        elif word == "--":
            ended = True
        elif word.startswith("--"):
            if word[2:] not in flags:
                flags.append(word[2:])
        else:
            positional.append(word)
    return positional, flags
`,
      [
        "Walk through the words once, with a name that says whether -- has been seen yet.",
        "word[2:] is the word without its first two characters.",
      ],
    ),
  }),
  written({
    id: "cl-write-head",
    concept: "py.argv",
    mode: "reasoning",
    difficulty: 1,
    slot: "cl-strings",
    ...program(
      "Define `main(argv)` for a program that works as `head` does, where `argv` is the list of words after the program's name. It is either a file name alone, or `-n`, a whole number and a file name, in that order. It prints the first 10 lines of the file, or the first n with `-n`, without adding blank lines. A file with fewer lines is printed whole.",
      {
        fileName: "head.py",
        starterCode: `def main(argv):
    with open(argv[0]) as f:
        print(f.read())
`,
        tests: `import contextlib
import io


def printed(argv):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        main(argv)
    return out.getvalue()


def make(name, count):
    with open(name, "w") as f:
        for i in range(1, count + 1):
            f.write(f"line {i}\\n")


def test_ten_lines_by_default():
    make("long.txt", 15)
    expect_equal(printed(["long.txt"]), "".join(f"line {i}\\n" for i in range(1, 11)))


def test_n_lines():
    make("short.txt", 5)
    expect_equal(printed(["-n", "2", "short.txt"]), "line 1\\nline 2\\n")


def test_fewer_lines_than_asked():
    make("tiny.txt", 2)
    expect_equal(printed(["-n", "4", "tiny.txt"]), "line 1\\nline 2\\n")
`,
      },
      `def main(argv):
    count = 10
    if argv[0] == "-n":
        count = int(argv[1])
        argv = argv[2:]
    with open(argv[0]) as f:
        lines = f.readlines()
    for line in lines[:count]:
        print(line, end="")
`,
      [
        "Look at argv[0] first: if it is -n, the number is argv[1] and the file name comes after it.",
        "The number is a string until you turn it into an int.",
        'Each line read from the file keeps its newline, so print it with end="".',
      ],
    ),
  }),

  // argparse.
  written({
    id: "cl-ap-times",
    concept: "py.argparse",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cl-argparse",
    ...output(REPEAT(", type=int"), "ababab", {
      command: "python3 rep.py ab --times 3",
      explanation: "word is ab, and --times takes the word 3 and makes it an int, so ab is repeated 3 times.",
      hints: ["What does type=int do to the word after --times?"],
    }),
    wrong: ["ab", "ab3", "ab ab ab"],
  }),
  written({
    id: "cl-ap-no-type",
    concept: "py.argparse",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cl-errors",
    ...word("This program stops with an error. Type its name.", "TypeError", {
      code: REPEAT(""),
      command: "python3 rep.py ab --times 3",
      run: "error",
      explanation:
        "With no type, --times stays the string 3, and a string cannot be multiplied by another string: TypeError.",
      hints: ["What type is args.times when add_argument gives no type?"],
    }),
    wrong: ["ValueError", "SystemExit", "IndexError"],
  }),
  written({
    id: "cl-ap-flag",
    concept: "py.argparse",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cl-argparse",
    ...output(
      lines([
        "import argparse",
        "",
        "parser = argparse.ArgumentParser()",
        'parser.add_argument("--shout", action="store_true")',
        'parser.add_argument("--name", default="you")',
        "args = parser.parse_args()",
        "print(args.shout, args.name)",
      ]),
      "False Asha",
      {
        command: "python3 hi.py --name Asha",
        explanation:
          "--shout is not on the line, so the store_true flag is False. --name takes the word after it, Asha.",
        hints: ["What is a store_true flag when it is left out?"],
      },
    ),
    wrong: ["None Asha", "True Asha", "False you"],
  }),
  written({
    id: "cl-ap-missing",
    concept: "py.argparse",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cl-errors",
    ...word(
      "This program stops before its own print runs. Type the name of the exception that stops it.",
      "SystemExit",
      {
        code: REPEAT(", type=int"),
        command: "python3 rep.py --times 3",
        run: "error",
        explanation:
          "word is positional, so it is required, and the line has no word without dashes. argparse prints the usage and the error to standard error and raises SystemExit, with status 2.",
        hints: ["Is a positional argument required?", "How does argparse end the program?"],
      },
    ),
    wrong: ["IndexError", "ValueError", "TypeError"],
  }),
  written({
    id: "cl-ap-dashes",
    concept: "py.argparse",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "cl-argparse",
    ...output(
      lines([
        "import argparse",
        "",
        "parser = argparse.ArgumentParser()",
        'parser.add_argument("--max-lines", type=int, default=5)',
        "args = parser.parse_args()",
        "print(args.max_lines + 1)",
      ]),
      "10",
      {
        command: "python3 show.py --max-lines 9",
        explanation:
          "The dash inside --max-lines becomes an underscore, args.max_lines, and type=int makes 9 a number: 10.",
        hints: ["What is --max-lines called on args?"],
      },
    ),
    wrong: ["6", "91", "9"],
  }),
  written({
    id: "cl-ap-order",
    concept: "py.argparse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "cl-argparse",
    ...output(REPEAT(", type=int"), "xyxy", {
      command: "python3 rep.py --times 2 xy",
      explanation:
        "An option may come before the positional argument: --times takes 2, and the word left over, xy, is word.",
      hints: ["Does an option have to come after the positional arguments?"],
    }),
  }),
  written({
    id: "cl-ap-short",
    concept: "py.argparse",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "cl-argparse",
    ...output(
      lines([
        "import argparse",
        "",
        "parser = argparse.ArgumentParser()",
        'parser.add_argument("word")',
        'parser.add_argument("-t", "--times", type=int, default=1)',
        'parser.add_argument("--shout", action="store_true")',
        "args = parser.parse_args()",
        "text = args.word.upper() if args.shout else args.word",
        'print("-".join([text] * args.times))',
      ]),
      "HI-HI-HI",
      {
        command: "python3 rep.py -t 3 hi --shout",
        explanation:
          "-t is a second name for --times, so times is 3. hi is the word, and --shout makes it HI. Three copies joined by dashes: HI-HI-HI.",
        hints: ["Which argument does -t belong to?", "What does the join put between the copies?"],
      },
    ),
  }),
  written({
    id: "cl-write-greet",
    concept: "py.argparse",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cl-main",
    ...program(
      "Define `main(argv)` with argparse, reading the list `argv` as `parse_args(argv)` reads it. The program takes a name, an option `--times` that is a whole number, 1 if it is left out, and a flag `--shout`. It prints `Hello, ` and the name and `!`, as many times as `--times` says, in capitals with `--shout`. A wrong command line, such as no name or a `--times` that is not a number, must end it as argparse does.",
      {
        fileName: "greet.py",
        starterCode: `import argparse


def main(argv):
    parser = argparse.ArgumentParser()
    args = parser.parse_args(argv)
    print(f"Hello, {argv[0]}!")
`,
        tests: `import contextlib
import io


def printed(argv):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        main(argv)
    return out.getvalue()


def test_once():
    expect_equal(printed(["Asha"]), "Hello, Asha!\\n")


def test_times_and_shout_anywhere():
    expect_equal(printed(["--times", "2", "Ravi"]), "Hello, Ravi!\\nHello, Ravi!\\n")
    expect_equal(printed(["--shout", "Ravi"]), "HELLO, RAVI!\\n")


def test_wrong_command_lines():
    with contextlib.redirect_stderr(io.StringIO()):
        with expect_raises(SystemExit):
            main([])
        with expect_raises(SystemExit):
            main(["Asha", "--times", "two"])
`,
      },
      `import argparse


def main(argv):
    parser = argparse.ArgumentParser()
    parser.add_argument("name")
    parser.add_argument("--times", type=int, default=1)
    parser.add_argument("--shout", action="store_true")
    args = parser.parse_args(argv)
    greeting = f"Hello, {args.name}!"
    if args.shout:
        greeting = greeting.upper()
    for _ in range(args.times):
        print(greeting)
`,
      [
        "Make the parser inside main, with one add_argument for each of the three.",
        'action="store_true" makes a flag; type=int and default=1 make the option.',
      ],
    ),
  }),
  written({
    id: "cl-write-count",
    concept: "py.argparse",
    mode: "reasoning",
    difficulty: 1,
    slot: "cl-main",
    ...program(
      "Define `main(argv)` with argparse for a small `wc`: it takes a file name, and flags `--lines` and `--words`. With `--lines` it prints the number of lines in the file; with `--words`, the number of words, as `split` counts them. With both flags, or neither, it prints both on one line, lines first, with a space between.",
      {
        fileName: "count.py",
        starterCode: `import argparse


def main(argv):
    parser = argparse.ArgumentParser()
    parser.add_argument("file")
    args = parser.parse_args(argv)
`,
        tests: `import contextlib
import io


def printed(argv):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        main(argv)
    return out.getvalue()


def make_poem():
    with open("poem.txt", "w") as f:
        f.write("one two\\nthree\\nfour five six\\n")


def test_lines():
    make_poem()
    expect_equal(printed(["poem.txt", "--lines"]), "3\\n")


def test_words():
    make_poem()
    expect_equal(printed(["--words", "poem.txt"]), "6\\n")


def test_both_or_neither():
    make_poem()
    expect_equal(printed(["poem.txt"]), "3 6\\n")
    expect_equal(printed(["--words", "--lines", "poem.txt"]), "3 6\\n")
`,
      },
      `import argparse


def main(argv):
    parser = argparse.ArgumentParser()
    parser.add_argument("file")
    parser.add_argument("--lines", action="store_true")
    parser.add_argument("--words", action="store_true")
    args = parser.parse_args(argv)
    with open(args.file) as f:
        text = f.read()
    lines = len(text.splitlines())
    words = len(text.split())
    if args.lines == args.words:
        print(lines, words)
    elif args.lines:
        print(lines)
    else:
        print(words)
`,
      [
        "Two store_true flags, and the file as a positional argument.",
        "Both flags, or neither, means print both counts: that is when the two flags are equal.",
      ],
    ),
  }),
];
