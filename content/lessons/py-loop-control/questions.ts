import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Stopping early: break, continue and search, each served as written. */
export const questions = [
  written({
    id: "lc-break",
    concept: "py.break-continue",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lc-break",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for ch in "data2024":
    if ch.isdigit():
        break
    print(ch)
print("stopped")
`,
    },
    key: { kind: "output", expected: "d\na\nt\na\nstopped" },
    wrong: ["d\na\nt\na\n2\nstopped", "data\nstopped", "d\na\nt\na"],
    explanation:
      "Each letter is printed until the first digit, 2. There break ends the loop at once, before that 2 is printed, and Python carries on after the loop with stopped.",
    hints: ["Which is the first character that is a digit?", "Does break come before or after the print?"],
  }),
  written({
    id: "lc-continue",
    concept: "py.break-continue",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lc-continue",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for i in range(1, 7):
    if i % 3 == 0:
        continue
    print(i)
`,
    },
    key: { kind: "output", expected: "1\n2\n4\n5" },
    wrong: ["1\n2", "3\n6", "1\n2\n4\n5\n6"],
    explanation:
      "For 3 and 6 the condition holds, so continue skips the print and goes on to the next pass. Every other number from 1 to 6 is printed. continue ends one pass, not the loop.",
    hints: ["Which values of i are multiples of 3?", "Does continue end the loop, or only this pass?"],
  }),
  written({
    id: "lc-while-true",
    concept: "py.break-continue",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0,
    slot: "lc-break",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 1
while True:
    n = n * 2
    if n > 50:
        break
print(n)
`,
    },
    key: { kind: "output", expected: "64" },
    explanation:
      "while True never stops on its own, so only break can end it. n doubles to 2, 4, 8, 16, 32 and 64, and 64 is the first value over 50, so break ends the loop there.",
    hints: ["What values does n take?", "Which is the first over 50?"],
  }),
  written({
    id: "lc-after-break",
    concept: "py.break-continue",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lc-continue",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `for i in range(10):
    print(i)
    if i == 3:
        break
        print("never")
`,
    },
    key: { kind: "number", value: 4 },
    wrong: ["3", "5", "10"],
    explanation:
      "It prints 0, 1, 2 and 3. On the pass where i is 3, break ends the loop, and the line after break can never run, so never is not printed.",
    hints: ["Is 3 printed before the break?", "Can the line after break ever run?"],
    run: "lines",
  }),
  written({
    id: "lc-write-skip",
    concept: "py.break-continue",
    mode: "reasoning",
    difficulty: 0,
    slot: "lc-write",
    prompt:
      "With a `for` loop and `continue`, print the numbers from 1 to 20 that are not multiples of 4, one to a line.",
    question: {
      kind: "code",
      fileName: "skip_fours.py",
      starterCode: `# 1 to 20, leaving out 4, 8, 12, 16 and 20.
`,
      tests: `def test_lines():
    expected = "".join(f"{n}\\n" for n in range(1, 21) if n % 4 != 0)
    expect_equal(output(), expected)


def test_count():
    expect_equal(len(output().splitlines()), 15)
`,
    },
    solution: `# 1 to 20, leaving out 4, 8, 12, 16 and 20.
for n in range(1, 21):
    if n % 4 == 0:
        continue
    print(n)
`,
    hints: ["Loop over range(1, 21).", "When n is a multiple of 4, continue before the print."],
  }),
  written({
    id: "lc-write-first-word",
    concept: "py.break-continue",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lc-write",
    prompt:
      "Without `split` or `find`, set `first_word` to the text before the first space in `sentence`: build it one character at a time, and stop with `break` at the space. Then print it.",
    question: {
      kind: "code",
      fileName: "first_word.py",
      starterCode: `sentence = "Gradient descent finds a minimum"
`,
      tests: withTries(
        `def test_sentence_unchanged():
    expect_equal(sentence, "Gradient descent finds a minimum")


def test_first_word():
    expect_equal(first_word, "Gradient")


def test_line():
    expect_equal(output(), "Gradient\\n")
`,
        [
          {
            set: { sentence: '"Attention is all you need"' },
            names: { first_word: "'Attention'" },
            prints: "Attention\n",
          },
          { set: { sentence: '"Hello"' }, names: { first_word: "'Hello'" }, prints: "Hello\n" },
        ],
      ),
    },
    solution: `sentence = "Gradient descent finds a minimum"
first_word = ""
for ch in sentence:
    if ch == " ":
        break
    first_word = first_word + ch
print(first_word)
`,
    hints: ["Start first_word as empty text.", "On each pass: if the character is a space, break; otherwise add it."],
  }),
  written({
    id: "lc-first",
    concept: "py.search",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lc-first",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "banana"
where = None
for i in range(len(word)):
    if word[i] == "n":
        where = i
        break
print(where)
`,
    },
    key: { kind: "output", expected: "2" },
    wrong: ["4", "None", "3"],
    explanation:
      "The first n in banana is at index 2. The loop records it and breaks at once, so the n at index 4 is never reached.",
    hints: ["Index from 0: b is 0, a is 1.", "What does break do once the first n is found?"],
  }),
  written({
    id: "lc-any",
    concept: "py.search",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lc-any",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `text = "pass1234"
has_digit = False
for ch in text:
    if ch.isdigit():
        has_digit = True
        break
print(has_digit)
`,
    },
    key: { kind: "output", expected: "True" },
    wrong: ["False", "1", "None"],
    explanation:
      "has_digit starts False, the answer if no digit is found. The 1 is a digit, so it becomes True and the loop stops: one match is enough to answer whether there is any.",
    hints: ["Does the text hold a digit?", "What does has_digit start as, and when does it change?"],
  }),
  written({
    id: "lc-best",
    concept: "py.search",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0,
    slot: "lc-best",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `digits = "3819274"
best = digits[0]
for d in digits:
    if d > best:
        best = d
print(best)
`,
    },
    key: { kind: "output", expected: "9" },
    explanation:
      "best starts as the first digit, 3, and is replaced whenever a later digit beats it: by 8, then by 9. Nothing beats 9, so it prints 9, the largest digit.",
    hints: ["What does best start as?", "Which digits replace it, in order?"],
  }),
  written({
    id: "lc-flag-bug",
    concept: "py.search",
    mode: "reasoning",
    seconds: 150,
    difficulty: 0.5,
    slot: "lc-any",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `text = "a1b"
has_digit = False
for ch in text:
    if ch.isdigit():
        has_digit = True
    else:
        has_digit = False
print(has_digit)
`,
    },
    key: { kind: "output", expected: "False" },
    explanation:
      "The 1 sets has_digit to True, but the else sets it back to False at the next character, b. So the answer only says whether the last character is a digit. Set the flag only on a match.",
    hints: ["What is has_digit after each character?", "What does the else do after the 1?"],
  }),
  written({
    id: "lc-prime",
    concept: "py.search",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "lc-any",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 91
is_prime = True
for d in range(2, n):
    if n % d == 0:
        is_prime = False
        break
print(is_prime, d)
`,
    },
    key: { kind: "output", expected: "False 7" },
    wrong: ["True 90", "False 13", "False 91"],
    explanation:
      "91 = 7 × 13. The loop tries 2, 3, 4, 5 and 6, none of which divides 91, then 7, which does: is_prime becomes False and break stops the loop with d at 7.",
    hints: ["What is the smallest number above 1 that divides 91?", "Where does break leave d?"],
  }),
  written({
    id: "lc-write-factor",
    concept: "py.search",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lc-write",
    prompt:
      "With a loop and `break`, set `factor` to the smallest divisor of `n` that is bigger than 1. Then print `Smallest factor of 323: 17` from it.",
    question: {
      kind: "code",
      fileName: "factor.py",
      starterCode: `n = 323
`,
      tests: withTries(
        `def test_n_unchanged():
    expect_equal(n, 323)


def test_factor():
    expect_equal(factor, 17)


def test_line():
    expect_equal(output(), "Smallest factor of 323: 17\\n")
`,
        [
          { set: { n: "91" }, names: { factor: "7" }, prints: "Smallest factor of 91: 7\n" },
          { set: { n: "13" }, names: { factor: "13" }, prints: "Smallest factor of 13: 13\n" },
          { set: { n: "100" }, names: { factor: "2" }, prints: "Smallest factor of 100: 2\n" },
        ],
      ),
    },
    solution: `n = 323
factor = n
for k in range(2, n):
    if n % k == 0:
        factor = k
        break
print(f"Smallest factor of {n}: {factor}")
`,
    hints: [
      "Try d = 2, 3, 4 and so on.",
      "The first d that divides n is the answer: record it and break.",
      "Start factor at n, the answer when nothing smaller divides it.",
    ],
  }),
  written({
    id: "lc-write-first-vowel",
    concept: "py.search",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lc-write",
    prompt:
      "With a `for` loop and `break`, set `first_vowel` to the first vowel in `word`, or to `None` if it has none. Then print it.",
    question: {
      kind: "code",
      fileName: "first_vowel.py",
      starterCode: `word = "stratum"
`,
      tests: withTries(
        `def test_word_unchanged():
    expect_equal(word, "stratum")


def test_first_vowel():
    expect_equal(first_vowel, "a")


def test_line():
    expect_equal(output(), "a\\n")
`,
        [
          { set: { word: '"python"' }, names: { first_vowel: "'o'" }, prints: "o\n" },
          { set: { word: '"rhythm"' }, names: { first_vowel: "None" }, prints: "None\n" },
          { set: { word: '"each"' }, names: { first_vowel: "'e'" }, prints: "e\n" },
        ],
      ),
    },
    solution: `word = "stratum"
first_vowel = None
for ch in word:
    if ch in "aeiou":
        first_vowel = ch
        break
print(first_vowel)
`,
    hints: ["Before the loop, set the answer for when no vowel is found.", "On the first vowel, record it and break."],
  }),
];
