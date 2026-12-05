import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Reading and writing files, each served as written. */
export const questions = [
  // Writing files.
  written({
    id: "fw-join",
    concept: "py.files-write",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fw-write",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("a.txt", "w") as f:
    f.write("hi")
    f.write("there\\n")
with open("a.txt") as f:
    print(repr(f.read()))
`,
    },
    key: { kind: "output", expected: "'hithere\\n'" },
    wrong: ["'hi\\nthere\\n'", "'hi there\\n'", "'hithere'"],
    explanation:
      'write writes exactly the string it is given and adds nothing, so "hi" and "there\\n" join into one line: \'hithere\\n\'. repr shows the newline as \\n.',
    hints: ["Does write add a newline or a space of its own?", "Put the two strings side by side."],
  }),
  written({
    id: "fw-mode-w",
    concept: "py.files-write",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fw-modes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("log.txt", "w") as f:
    f.write("first\\n")
with open("log.txt", "w") as f:
    f.write("second\\n")
with open("log.txt") as f:
    print(f.read())
`,
    },
    key: { kind: "output", expected: "second" },
    wrong: ["first\nsecond", "first", "second\nfirst"],
    explanation:
      'Opening with "w" empties the file before writing, so the second block throws away "first" and the file holds only "second".',
    hints: ['What does "w" do to a file that is already there?', "Which writes are left in the file at the end?"],
  }),
  written({
    id: "fw-mode-a",
    concept: "py.files-write",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fw-modes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("log.txt", "w") as f:
    f.write("first\\n")
with open("log.txt", "a") as f:
    f.write("second\\n")
with open("log.txt") as f:
    print(f.read())
`,
    },
    key: { kind: "output", expected: "first\nsecond" },
    wrong: ["second", "second\nfirst", "firstsecond"],
    explanation:
      'Opening with "a" keeps what is there and adds to the end, so the file holds "first" and then "second", each on its own line.',
    hints: ['What does "a" do to what is already in the file?', "Where does appended text go?"],
  }),
  written({
    id: "fw-type",
    concept: "py.files-write",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "fw-write",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `scores = [72, 85]
with open("scores.txt", "w") as f:
    for s in scores:
        f.write(s)
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["ValueError", "FileNotFoundError", "NameError"],
    explanation:
      'write takes only a string, and s is the int 72, so Python stops with TypeError. f.write(f"{s}\\n") writes the number as text, on a line of its own.',
    hints: ["What type is s?", "What type of value does write take?"],
    run: "error",
  }),
  written({
    id: "fw-loop-repeat",
    concept: "py.files-write",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fw-modes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for run in range(3):
    with open("runs.txt", "a") as f:
        f.write(f"run {run}\\n")
with open("runs.txt") as f:
    print(f.read())
`,
    },
    key: { kind: "output", expected: "run 0\nrun 1\nrun 2" },
    wrong: ["run 2", "run 0", "run 1\nrun 2\nrun 3"],
    explanation:
      'Each pass opens the file with "a", which adds to it, so the three lines build up: run 0, run 1 and run 2. With "w" only the last would be left.',
    hints: ["Does each open empty the file, or add to it?", "Which numbers does range(3) give?"],
  }),
  written({
    id: "fw-spaces",
    concept: "py.files-write",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fw-write",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("a.txt", "w") as f:
    for w in ["tea", "milk", "jam"]:
        f.write(w + " ")
    f.write("\\n")
with open("a.txt") as f:
    print(repr(f.read()))
`,
    },
    key: { kind: "output", expected: "'tea milk jam \\n'" },
    explanation:
      "Each word is written with a space after it, and nothing ends the line until the last write, so the file holds one line, 'tea milk jam \\n', with a space before its newline.",
    hints: ["What is written after each word?", "When is the newline written?"],
  }),
  written({
    id: "fw-closed",
    concept: "py.files-write",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "fw-modes",
    prompt: "This program stops with an error on its last line. What is the error's name?",
    question: {
      kind: "word",
      code: `with open("notes.txt", "w") as f:
    f.write("one\\n")
f.write("two\\n")
`,
    },
    key: { kind: "word", expected: "ValueError" },
    explanation:
      "The with block closed the file when it ended, so the last line writes to a closed file. Python stops with ValueError: I/O operation on closed file.",
    hints: ["Is the last line inside the with block?", "What does a with block do to the file when it ends?"],
    run: "error",
  }),
  written({
    id: "fw-count-lines",
    concept: "py.files-write",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fw-modes",
    prompt: "How many lines does `out.txt` hold once this program has run?",
    question: {
      kind: "number",
      code: `with open("out.txt", "w") as f:
    f.write("a\\n")
with open("out.txt", "a") as f:
    f.write("b\\n")
    f.write("c\\n")
with open("out.txt", "w") as f:
    f.write("d\\n")
    f.write("e\\n")
`,
    },
    key: { kind: "number", value: 2 },
    explanation:
      'The last block opens the file with "w", which empties it, so only the two lines it writes are left: d and e.',
    hints: ["Which block runs last?", 'What does "w" do to what is already there?'],
    run: { value: 'len(open("out.txt").readlines())' },
  }),
  written({
    id: "fw-write-squares",
    concept: "py.files-write",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fl-write",
    prompt:
      'Define `save_squares(name, n)` that writes the squares of 1 to `n` to the file called `name`, one to a line, so that `save_squares("sq.txt", 3)` makes a file holding `1`, `4` and `9`, each ending in a newline. Writing a file that is already there replaces what it held.',
    question: {
      kind: "code",
      fileName: "squares.py",
      starterCode: `def save_squares(name, n):
    pass
`,
      tests: `def read(name):
    with open(name) as f:
        return f.read()


def test_three():
    save_squares("sq.txt", 3)
    expect_equal(read("sq.txt"), "1\\n4\\n9\\n")


def test_one():
    save_squares("one.txt", 1)
    expect_equal(read("one.txt"), "1\\n")


def test_replaces_what_was_there():
    save_squares("again.txt", 4)
    save_squares("again.txt", 2)
    expect_equal(read("again.txt"), "1\\n4\\n")
`,
    },
    solution: `def save_squares(name, n):
    with open(name, "w") as f:
        for k in range(1, n + 1):
            f.write(f"{k * k}\\n")
`,
    hints: [
      'Open the file with "w" in a with block, then loop from 1 to n.',
      "write takes a string, and each line needs its own newline.",
    ],
  }),
  written({
    id: "fw-write-log",
    concept: "py.files-write",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fl-write",
    prompt:
      "Define `log(name, step, loss)` that adds one line to the end of the file called `name`, in exactly the form `step 3: loss 2.5` and ending in a newline, keeping every line already there. Calling it for steps 1 and 2 should leave two lines in the file.",
    question: {
      kind: "code",
      fileName: "log.py",
      starterCode: `def log(name, step, loss):
    pass
`,
      tests: `def read(name):
    with open(name) as f:
        return f.read()


def test_one_line():
    log("one.txt", 3, 2.5)
    expect_equal(read("one.txt"), "step 3: loss 2.5\\n")


def test_keeps_what_was_there():
    log("run.txt", 1, 4.0)
    log("run.txt", 2, 3.25)
    expect_equal(read("run.txt"), "step 1: loss 4.0\\nstep 2: loss 3.25\\n")
`,
    },
    solution: `def log(name, step, loss):
    with open(name, "a") as f:
        f.write(f"step {step}: loss {loss}\\n")
`,
    hints: [
      "Which mode adds to the end of a file instead of emptying it?",
      "An f-string builds the line; end it with \\n.",
    ],
  }),

  // Reading files.
  written({
    id: "rd-readlines",
    concept: "py.files-read",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "rd-read",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("pets.txt", "w") as f:
    f.write("cat\\ndog\\n")
with open("pets.txt") as f:
    print(f.readlines())
`,
    },
    key: { kind: "output", expected: "['cat\\n', 'dog\\n']" },
    wrong: ["['cat', 'dog']", "'cat\\ndog\\n'", "['cat\\ndog\\n']"],
    explanation:
      "readlines gives a list with one string for each line, and each line keeps its newline: ['cat\\n', 'dog\\n'].",
    hints: ["Does readlines give one string or a list?", "Does each line keep its newline?"],
  }),
  written({
    id: "rd-print-lines",
    concept: "py.files-read",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rd-read",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("pets.txt", "w") as f:
    f.write("cat\\ndog\\n")
with open("pets.txt") as f:
    for line in f:
        print(line)
`,
    },
    key: { kind: "output", expected: "cat\n\ndog" },
    wrong: ["cat\ndog", "catdog", "['cat\\n', 'dog\\n']"],
    explanation:
      "Each line keeps its newline, and print adds another, so there is a blank line after cat. print(line.strip()) would print cat and dog with no blank line between.",
    hints: ["What does each line end with?", "What does print add after what it shows?"],
  }),
  written({
    id: "rd-strip",
    concept: "py.files-read",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rd-lines",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("pets.txt", "w") as f:
    f.write("cat\\n  dog \\n")
with open("pets.txt") as f:
    print([line.strip() for line in f])
`,
    },
    key: { kind: "output", expected: "['cat', 'dog']" },
    wrong: ["['cat\\n', '  dog \\n']", "['cat', '  dog ']", "['cat\\n', 'dog\\n']"],
    explanation:
      "strip takes the newline off each line, and the spaces at either end too, so the list is ['cat', 'dog'].",
    hints: ["What does strip take off?", "Spaces at either end count as well as the newline."],
  }),
  written({
    id: "rd-missing",
    concept: "py.files-read",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rd-read",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `with open("marks.txt", "w") as f:
    f.write("72\\n")
with open("mark.txt") as f:
    print(f.read())
`,
    },
    key: { kind: "word", expected: "FileNotFoundError" },
    wrong: ["NameError", "ValueError", "KeyError"],
    explanation:
      "The program writes marks.txt but then opens mark.txt, a file that is not there, so Python stops with FileNotFoundError.",
    hints: ["Compare the two file names letter by letter.", "Which error does open give for a file that is not there?"],
    run: "error",
  }),
  written({
    id: "rd-read-twice",
    concept: "py.files-read",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "rd-lines",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `with open("a.txt", "w") as f:
    f.write("abc\\n")
with open("a.txt") as f:
    first = f.read()
    second = f.read()
print(len(first), len(second))
`,
    },
    key: { kind: "output", expected: "4 0" },
    wrong: ["4 4", "3 0", "3 3"],
    explanation:
      "The first read gives the whole file, 'abc\\n', four characters with the newline. The file object reads on from where it stopped, at the end, so the second read gives ''.",
    hints: ["Count the newline as a character.", "Where does the second read start from?"],
  }),
  written({
    id: "rd-sum",
    concept: "py.files-read",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "rd-lines",
    prompt: "What number does `total` hold after this runs?",
    question: {
      kind: "number",
      code: `with open("nums.txt", "w") as f:
    for n in [4, 9, 15]:
        f.write(f"{n}\\n")
total = 0
with open("nums.txt") as f:
    for line in f:
        if int(line) > 5:
            total += int(line)
`,
    },
    key: { kind: "number", value: 24 },
    explanation:
      "The file holds 4, 9 and 15, a line each. int ignores the newline, and only 9 and 15 are more than 5, so total is 9 + 15 = 24.",
    hints: ["What does the file hold?", "Which of its numbers pass the test?"],
    run: { value: "total" },
  }),
  written({
    id: "rd-count-long",
    concept: "py.files-read",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "rd-lines",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `with open("w.txt", "w") as f:
    f.write("ox\\ncat\\nemu\\nhorse\\n")
n = 0
with open("w.txt") as f:
    for line in f:
        if len(line) > 3:
            n += 1
`,
    },
    key: { kind: "number", value: 3 },
    explanation:
      "Each line keeps its newline, so the lengths are 3, 4, 4 and 6, not 2, 3, 3 and 5. Three of them are more than 3: cat, emu and horse.",
    hints: ["Does len count the newline at the end of each line?", "Work out len for each of the four lines."],
    run: { value: "n" },
  }),
  written({
    id: "rd-write-count",
    concept: "py.files-read",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fl-write",
    prompt:
      "Define `count_words(name)` that returns how many words the file called `name` holds, counting the words of every line, where a line's words are what `split()` with no argument gives, so a blank line has none.",
    question: {
      kind: "code",
      fileName: "count.py",
      starterCode: `def count_words(name):
    return 0
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_one_line():
    make("a.txt", "to be or not to be\\n")
    expect_equal(count_words("a.txt"), 6)


def test_several_lines():
    make("b.txt", "the cat\\nsat on\\n\\nthe mat\\n")
    expect_equal(count_words("b.txt"), 6)


def test_empty_file():
    make("c.txt", "")
    expect_equal(count_words("c.txt"), 0)
`,
    },
    solution: `def count_words(name):
    count = 0
    with open(name) as f:
        for row in f:
            count += len(row.split())
    return count
`,
    hints: [
      "Read the file a line at a time and keep a running count.",
      "split() with no argument gives a line's words, and none for a blank line.",
    ],
  }),
  written({
    id: "rd-write-longest",
    concept: "py.files-read",
    mode: "reasoning",
    difficulty: 1,
    slot: "fl-write",
    prompt:
      'Define `longest_line(name)` that returns the longest line of the file called `name`, without its newline. If two lines are equally long, return the first. If the file is empty, return `""`.',
    question: {
      kind: "code",
      fileName: "longest.py",
      starterCode: `def longest_line(name):
    return ""
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_longest():
    make("a.txt", "ox\\nhorse\\ncat\\n")
    expect_equal(longest_line("a.txt"), "horse")


def test_first_of_equals():
    make("b.txt", "cat\\nemu\\nox\\n")
    expect_equal(longest_line("b.txt"), "cat")


def test_no_newline_on_the_last_line():
    make("c.txt", "ab\\nabc")
    expect_equal(longest_line("c.txt"), "abc")


def test_empty():
    make("d.txt", "")
    expect_equal(longest_line("d.txt"), "")
`,
    },
    solution: `def longest_line(name):
    best = ""
    with open(name) as f:
        for row in f:
            row = row.strip("\\n")
            if len(row) > len(best):
                best = row
    return best
`,
    hints: [
      "Keep the longest line so far, and replace it only when a line is strictly longer.",
      "Take the newline off each line before you measure it.",
    ],
  }),
];
