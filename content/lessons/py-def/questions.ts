import "server-only";
import { written } from "@/engine/learn/items";

/** Captures what a call prints, for tests of functions that print. */
const CAPTURE = `import contextlib
import io


def printed_by(call):
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        call()
    return buffer.getvalue()
`;

/** The questions written for Your own functions, each served as written. */
export const questions = [
  // Defining and calling.
  written({
    id: "df-twice",
    concept: "py.def",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "df-define",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def line():
    print("--")

print("A")
line()
line()
print("B")
`,
    },
    key: { kind: "output", expected: "A\n--\n--\nB" },
    wrong: ["--\nA\n--\nB", "A\nB", "A\n--\nB"],
    explanation:
      "The def line makes the function and prints nothing. Then A is printed, each of the two calls runs the body once, printing --, and B comes last.",
    hints: ["What does the def line itself print?", "Each call runs the body once."],
  }),
  written({
    id: "df-uncalled",
    concept: "py.def",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "df-define",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def hello():
    print("Hello")

print("Start")
`,
    },
    key: { kind: "output", expected: "Start" },
    wrong: ["Hello\nStart", "Start\nHello", "Hello"],
    explanation:
      "Defining hello makes the function but never runs its body, and nothing calls it. So only Start is printed.",
    hints: ["Is hello ever called?", "A def line does not run the body."],
  }),
  written({
    id: "df-loop-call",
    concept: "py.def",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "df-define",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def tick():
    print("tick")

for k in range(3):
    tick()
print("done")
`,
    },
    key: { kind: "output", expected: "tick\ntick\ntick\ndone" },
    wrong: ["tick\ndone", "tick\ntick\ndone", "done\ntick\ntick\ntick"],
    explanation:
      "The loop makes three passes, and each pass calls tick, which prints tick. After the loop, done is printed once.",
    hints: ["How many passes does the loop make?", "What does each call print?"],
  }),
  written({
    id: "df-too-soon",
    concept: "py.def",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "df-order",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `greet()

def greet():
    print("Hi")
`,
    },
    key: { kind: "word", expected: "NameError" },
    wrong: ["SyntaxError", "TypeError", "ValueError"],
    explanation:
      "Python runs from the top, so the call on the first line comes before the def line has made greet. The name does not exist yet: NameError: name 'greet' is not defined.",
    hints: ["Which line runs first?", "Does greet exist when it is called?"],
    run: "error",
  }),
  written({
    id: "df-order-print",
    concept: "py.def",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "df-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("one")

def two():
    print("two")

print("three")
two()
`,
    },
    key: { kind: "output", expected: "one\nthree\ntwo" },
    wrong: ["one\ntwo\nthree", "one\nthree", "two\none\nthree"],
    explanation:
      "The body of two runs only when two is called, which is on the last line. So one and three are printed first, as the program reaches them, and two comes last.",
    hints: ["When does the body of two run?", "Follow the program from the top, line by line."],
  }),
  written({
    id: "df-dots",
    concept: "py.def",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "df-define",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `def dot():
    print(".")

for i in range(4):
    for j in range(i):
        dot()
dot()
`,
    },
    key: { kind: "number", value: 7 },
    explanation:
      "Each call prints one line. The inner loop calls dot 0, 1, 2 and 3 times as i goes from 0 to 3, which is 6 calls, and the last line calls it once more: 7.",
    hints: ["Each call prints one line, so count the calls.", "How many times does the inner loop run for each i?"],
    run: "lines",
  }),
  written({
    id: "df-redefine",
    concept: "py.def",
    mode: "reasoning",
    seconds: 60,
    difficulty: 0.5,
    slot: "df-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def say():
    print("first")

say()

def say():
    print("second")

say()
`,
    },
    key: { kind: "output", expected: "first\nsecond" },
    explanation:
      "A def line works like an assignment: it makes a function and gives it the name. The first call uses the first function. The second def line then gives the name say to a new function, which the second call runs.",
    hints: ["What does say name when the first call runs?", "What does the second def line do to the name say?"],
  }),
  written({
    id: "df-write-rule",
    concept: "py.def",
    mode: "reasoning",
    difficulty: 0,
    slot: "df-write",
    prompt:
      "Define a function `rule()` that prints a line of 20 `=` signs. Then, using it, print a rule, the line `Bedrock`, and a rule again.",
    question: {
      kind: "code",
      fileName: "rule.py",
      starterCode: `# Define rule() here, then use it.
`,
      tests: `${CAPTURE}

def test_rule_prints_one_line():
    expect_equal(printed_by(rule), "=" * 20 + "\\n")


def test_program():
    expect_equal(output(), "=" * 20 + "\\nBedrock\\n" + "=" * 20 + "\\n")
`,
    },
    solution: `def rule():
    print("=" * 20)


rule()
print("Bedrock")
rule()
`,
    hints: ["The body of rule is one print.", "Define rule first, then call it twice around the print of Bedrock."],
  }),

  // Parameters and arguments.
  written({
    id: "pa-shout",
    concept: "py.parameters",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "df-params",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def shout(word):
    print(word.upper() + "!")

shout("stop")
shout("go")
`,
    },
    key: { kind: "output", expected: "STOP!\nGO!" },
    wrong: ["stop!\ngo!", "STOP!", "WORD!\nWORD!"],
    explanation:
      'The first call runs the body with word as "stop", printing STOP!. The second runs it again with word as "go", printing GO!.',
    hints: ["What value does word take in the first call?", "Each call runs the body with its own argument."],
  }),
  written({
    id: "pa-price",
    concept: "py.parameters",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "df-params",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def price(item, rupees):
    print(item, "costs", rupees)

price("Tea", 15)
price(20, "Samosa")
`,
    },
    key: { kind: "output", expected: "Tea costs 15\n20 costs Samosa" },
    wrong: ["Tea costs 15\nSamosa costs 20", "item costs rupees\nitem costs rupees", "Tea costs 15"],
    explanation:
      'Arguments are matched by position. In the second call the first argument is 20, so item is 20 and rupees is "Samosa", and the body prints them in that order.',
    hints: ["Which parameter gets the first argument?", "Python does not look at what the values mean."],
  }),
  written({
    id: "pa-expression",
    concept: "py.parameters",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "df-params",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def square(n):
    print(n * n)

x = 3
square(x + 1)
square(x)
`,
    },
    key: { kind: "output", expected: "16\n9" },
    wrong: ["10\n9", "9\n16", "16\n16"],
    explanation:
      "The argument x + 1 is worked out first, so n is 4 and the body prints 16. The second call gives n the value 3, and prints 9.",
    hints: ["Work out the argument before the body runs.", "n gets a value, not the expression."],
  }),
  written({
    id: "pa-missing",
    concept: "py.parameters",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "df-count",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def area(width, height):
    print(width * height)

area(5)
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["NameError", "ValueError", "SyntaxError"],
    explanation:
      "area has two parameters but the call gives only one argument, so height would have no value. Python stops with TypeError: area() missing 1 required positional argument: 'height'.",
    hints: ["How many parameters does area have?", "How many arguments does the call give?"],
    run: "error",
  }),
  written({
    id: "pa-stars",
    concept: "py.parameters",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "df-params",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def stars(n):
    print("*" * n)

for k in range(1, 4):
    stars(k)
`,
    },
    key: { kind: "output", expected: "*\n**\n***" },
    wrong: ["***\n***\n***", "*\n**", "**\n***\n****"],
    explanation:
      "The loop calls stars with k as 1, 2 and 3, so n takes each of those values in turn, and each call prints that many stars.",
    hints: ["What values does k take?", "Each call gives n the value of k at that moment."],
  }),
  written({
    id: "pa-mix",
    concept: "py.parameters",
    mode: "reasoning",
    seconds: 60,
    difficulty: 0.5,
    slot: "df-params",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def mix(x, y):
    print(x * 10 + y)

mix(4, 7)
mix(2 + 3, 9 - 8)
`,
    },
    key: { kind: "output", expected: "47\n51" },
    explanation:
      "The first call gives x the value 4 and y the value 7, so the body prints 47. In the second, the arguments are worked out first, 5 and 1, so it prints 51.",
    hints: ["Work out each argument before the body runs.", "Which parameter gets which value?"],
  }),
  written({
    id: "pa-calls",
    concept: "py.parameters",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "df-count",
    prompt: "What number does `total` hold after this runs?",
    question: {
      kind: "number",
      code: `total = 0

def add(amount, times):
    print(amount * times)

for n in range(1, 4):
    add(n, n)
    total = total + n * n
`,
    },
    key: { kind: "number", value: 14 },
    explanation:
      "The loop calls add with both arguments equal to n, and adds n × n to total each pass: 1 + 4 + 9 = 14. The function only prints; it is the loop that changes total.",
    hints: ["What values does n take?", "Which line changes total?"],
    run: { value: "total" },
  }),
  written({
    id: "pa-write-greet",
    concept: "py.parameters",
    mode: "reasoning",
    difficulty: 0,
    slot: "df-write",
    prompt:
      "Define `greet(name, times)` so that it prints `Hello, <name>!` on `times` lines. Then call it to greet `Asha` twice, then `Ravi` once.",
    question: {
      kind: "code",
      fileName: "greet.py",
      starterCode: `# Define greet(name, times) here, then call it.
`,
      tests: `${CAPTURE}

def test_greet():
    expect_equal(printed_by(lambda: greet("Meera", 3)), "Hello, Meera!\\n" * 3)


def test_no_times():
    expect_equal(printed_by(lambda: greet("Meera", 0)), "")


def test_program():
    expect_equal(output(), "Hello, Asha!\\nHello, Asha!\\nHello, Ravi!\\n")
`,
    },
    solution: `def greet(name, times):
    for k in range(times):
        print(f"Hello, {name}!")


greet("Asha", 2)
greet("Ravi", 1)
`,
    hints: ["A for loop over `range(times)` prints the line `times` times.", "Build the line with an f-string."],
  }),
  written({
    id: "pa-write-rectangle",
    concept: "py.parameters",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "df-write",
    prompt:
      "Define `rectangle(width, height, mark)` that prints a rectangle `height` lines tall, each line `width` copies of `mark`. Then call it to draw a rectangle 6 wide and 2 tall made of `#`.",
    question: {
      kind: "code",
      fileName: "rectangle.py",
      starterCode: `# Define rectangle(width, height, mark), then call it.
`,
      tests: `${CAPTURE}

def test_small():
    expect_equal(printed_by(lambda: rectangle(3, 2, "*")), "***\\n***\\n")


def test_tall():
    expect_equal(printed_by(lambda: rectangle(1, 4, "o")), "o\\no\\no\\no\\n")


def test_program():
    expect_equal(output(), "######\\n######\\n")
`,
    },
    solution: `def rectangle(width, height, mark):
    for row in range(height):
        print(mark * width)


rectangle(6, 2, "#")
`,
    hints: ["One print per line of the rectangle.", "mark * width makes one line."],
  }),
];
