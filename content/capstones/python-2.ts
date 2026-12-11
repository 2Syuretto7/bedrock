import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Values and types: four short programs that
 * take text apart, decide true or false, keep money exact and find what
 * counts as nothing, each marked by its tests.
 */
export const python2: CapstoneSpec = {
  id: "python-2",
  kind: "mini",
  title: "Values, taken apart",
  module: "python-2",
  closes: [
    "py.comparisons",
    "py.boolean-logic",
    "py.float-representation",
    "py.float-comparison",
    "py.exact-fractions",
    "py.indexing",
    "py.slicing",
    "py.immutability",
    "py.methods",
    "py.string-methods",
    "py.membership",
    "py.types",
    "py.none",
    "py.truthiness",
    "py.short-circuit",
  ],
  minutes: 60,
  dek: "Tidy a name someone typed, test a phrase for a palindrome, add money without losing a paisa, and count what a form left empty.",
  brief: [
    "This mini-capstone closes the Values and types module. It asks you to write, unaided, four small programs that use what the module taught about values: comparisons and logic, floats and exact numbers, taking text apart, the methods text carries, and types, None, truth and short-circuiting.",
    "There are four parts:",
    [
      "1. **Tidy a name.** String methods, indexing, and why the original text never changes.",
      "2. **Read it backwards.** Slicing, comparisons and `in`.",
      "3. **Money that stays exact.** A float sum, a fair comparison, and the exact answer.",
      "4. **What counts as nothing.** Truthiness, None, types, and what `and` and `or` give back, without a single `if`.",
    ].join("\n"),
    "Set aside about an hour. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "name",
      title: "Tidy a name",
      prompt: [
        "A form gave you a name with stray spaces and odd capitals. Set `clean` to the name with the spaces at either end removed and each word starting with a capital, and `initials` to the first letter of each of its two words, each followed by a full stop. Then print:",
        "```\nAda Lovelace (A.L.)\n```",
        "Find where the second word starts with a method, rather than counting: a different name should give its own line. Leave `raw` as it was given.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "name.py",
        starterCode: `# A name as someone typed it.
raw = "   ada LOVELACE  "
`,
        tests: `def test_raw_unchanged():
    expect_equal(raw, "   ada LOVELACE  ")


def test_clean():
    expect_equal(clean, "Ada Lovelace")


def test_initials():
    expect_equal(initials, "A.L.")


def test_line():
    expect_equal(output(), "Ada Lovelace (A.L.)\\n")
`,
        concepts: ["py.string-methods", "py.methods", "py.indexing", "py.immutability"],
      },
      solution: `# A name as someone typed it.
raw = "   ada LOVELACE  "

clean = raw.strip().title()
second = clean.find(" ") + 1
initials = clean[0] + "." + clean[second] + "."
print(f"{clean} ({initials})")
`,
    },
    {
      id: "backwards",
      title: "Read it backwards",
      prompt: [
        "A palindrome reads the same backwards as forwards, once capitals and spaces are set aside. Set `letters` to `phrase` in lower case with its spaces taken out, `backwards` to `letters` reversed with a slice, `is_palindrome` to whether the two are equal, and `has_odd` to whether the letters contain `odd`. Then print:",
        "```\nneveroddoreven reads the same backwards: True\nIt contains odd: True\n```",
        "Work everything out from `phrase`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "backwards.py",
        starterCode: `# A phrase to test.
phrase = "Never odd or even"
`,
        tests: `def test_phrase_unchanged():
    expect_equal(phrase, "Never odd or even")


def test_letters():
    expect_equal((letters, backwards), ("neveroddoreven", "neveroddoreven"))


def test_answers_are_bools():
    expect_equal((is_palindrome, has_odd), (True, True))
    expect_equal((type(is_palindrome), type(has_odd)), (bool, bool))


def test_lines():
    expect_equal(output(), "neveroddoreven reads the same backwards: True\\nIt contains odd: True\\n")
`,
        concepts: ["py.slicing", "py.comparisons", "py.membership", "py.string-methods"],
      },
      solution: `# A phrase to test.
phrase = "Never odd or even"

letters = phrase.lower().replace(" ", "")
backwards = letters[::-1]
is_palindrome = letters == backwards
has_odd = "odd" in letters
print(f"{letters} reads the same backwards: {is_palindrome}")
print(f"It contains odd: {has_odd}")
`,
    },
    {
      id: "money",
      title: "Money that stays exact",
      prompt: [
        "Two prices, 0.1 and 0.2 of a rupee, are added as floats. Set `float_total` to their sum, `equal` to whether it equals `0.3` exactly, and `close` to whether it is close to `0.3` by `math.isclose`. Then set `exact` to the same sum made with `Fraction`, from the prices written as text, so that nothing is lost. Print:",
        "```\n0.1 + 0.2 = 0.30000000000000004\nEqual to 0.3? False. Close to 0.3? True.\nExactly: 3/10\n```",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "money.py",
        starterCode: `# Two prices, in rupees.
price_a = 0.1
price_b = 0.2
`,
        tests: `def test_prices_unchanged():
    expect_equal((price_a, price_b), (0.1, 0.2))


def test_float_sum():
    expect_equal(float_total, 0.1 + 0.2)
    expect_equal((equal, close), (False, True))


def test_exact():
    from fractions import Fraction

    expect_equal(type(exact), Fraction)
    expect_equal(exact, Fraction(3, 10))


def test_lines():
    expect_equal(
        output(),
        "0.1 + 0.2 = 0.30000000000000004\\n"
        "Equal to 0.3? False. Close to 0.3? True.\\n"
        "Exactly: 3/10\\n",
    )
`,
        concepts: ["py.float-representation", "py.float-comparison", "py.exact-fractions", "py.comparisons"],
      },
      solution: `import math
from fractions import Fraction

# Two prices, in rupees.
price_a = 0.1
price_b = 0.2

float_total = price_a + price_b
equal = float_total == 0.3
close = math.isclose(float_total, 0.3)
exact = Fraction("0.1") + Fraction("0.2")
print(f"{price_a} + {price_b} = {float_total}")
print(f"Equal to 0.3? {equal}. Close to 0.3? {close}.")
print(f"Exactly: {exact}")
`,
    },
    {
      id: "empty",
      title: "What counts as nothing",
      prompt: [
        'A sign-up form came back with some fields empty: an empty name, an age of 0, no email at all, and a city. Without writing a single `if`, set `filled` to how many of the four fields hold something that counts as true, `email_missing` to whether `email` is `None`, `all_filled` to whether every field counts as true, and `age_is_int` to whether `age` is an `int`. Set `greeting_name` to the name, or `"Guest"` when it is empty, and `initial` to the city\'s first letter, or `None` when there is no city, each in one line with `and` or `or`. Then print:',
        "```\nFields filled in: 1 of 4.\nEmail missing: True. Every field filled: False.\nAge is an int: True\nHello, Guest, from P.\n```",
        "Work everything out from the four fields: a different form should give its own lines.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "form.py",
        starterCode: `# What the form sent back.
name = ""
age = 0
email = None
city = "Pune"
`,
        tests: `def test_fields_unchanged():
    expect_equal((name, age, email, city), ("", 0, None, "Pune"))


def test_filled():
    expect_equal(filled, 1)


def test_answers():
    expect_equal((email_missing, all_filled, age_is_int), (True, False, True))
    expect_equal(type(all_filled), bool)


def test_and_or():
    expect_equal((greeting_name, initial), ("Guest", "P"))


def test_lines():
    expect_equal(
        output(),
        "Fields filled in: 1 of 4.\\n"
        "Email missing: True. Every field filled: False.\\n"
        "Age is an int: True\\n"
        "Hello, Guest, from P.\\n",
    )
`,
        concepts: ["py.truthiness", "py.none", "py.types", "py.boolean-logic", "py.short-circuit"],
      },
      solution: `# What the form sent back.
name = ""
age = 0
email = None
city = "Pune"

filled = int(bool(name)) + int(bool(age)) + int(bool(email)) + int(bool(city))
email_missing = email is None
all_filled = bool(name) and bool(age) and bool(email) and bool(city)
age_is_int = isinstance(age, int)
greeting_name = name or "Guest"
initial = city and city[0] or None
print(f"Fields filled in: {filled} of 4.")
print(f"Email missing: {email_missing}. Every field filled: {all_filled}.")
print(f"Age is an int: {age_is_int}")
print(f"Hello, {greeting_name}, from {initial}.")
`,
    },
  ],
};
