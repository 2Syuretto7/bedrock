import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-booleans",
  title: "True or false: comparisons and logic",
  dek: "Ask Python questions it answers with True or False. Compare numbers and text, combine the answers with and, or and not, and get ready for programs that decide.",
  minutes: 50,
  teaches: [
    { id: "py.comparisons", title: "Comparisons, and the bool type: True and False" },
    { id: "py.boolean-logic", title: "Combining conditions with and, or and not" },
  ],
  requires: ["py.operators", "py.variables", "py.strings"],
  revisits: ["py.builtins", "py.bases", "py.error-types", "num.modular", "num.divisibility", "num.absolute-value"],
  tries: [
    {
      id: "bo-try-letters",
      fileName: "letters.py",
      code: 'print("a" < "b")\nprint("B" < "a")\nprint(ord("A"), ord("B"), ord("a"))\n',
    },
  ],
  questions: [
    {
      id: "bo-recall",
      kind: "number",
      code: 'total = int("101", 2) + max(3, abs(-7), 2)\n',
    },
    {
      id: "bo-compare",
      kind: "output",
      code: "print(3 < 5)\nprint(7 == 7.0)\nprint(10 != 2 * 5)\nprint(type(3 > 2))\n",
    },
    {
      id: "bo-even",
      kind: "choice",
      options: ["`False True`", "`True False`", "`1 0`", "`0 1`"],
      code: "n = 17\nprint(n % 2 == 0, n % 2 == 1)\n",
    },
    {
      id: "bo-strings",
      kind: "output",
      code: 'print("apple" < "banana")\nprint("Zebra" < "apple")\nprint("10" < "9")\nprint("cat" == "Cat")\n',
    },
    {
      id: "bo-mixed",
      kind: "choice",
      options: ["It prints `True`", "It prints `False`", "It stops with `TypeError`", "It stops with `ValueError`"],
      code: 'age = "17"\nprint(age < 18)\n',
    },
    {
      id: "bo-logic",
      kind: "output",
      code: "ready = True\nchecked = False\nprint(ready and checked)\nprint(ready or checked)\nprint(not ready)\nprint(not (ready and checked))\n",
    },
    {
      id: "bo-range",
      kind: "output",
      code: "x = 15\nprint(10 <= x < 20)\nprint(x < 10 or x > 20)\nprint(10 <= x < 20 and x % 4 == 0)\n",
    },
    {
      id: "bo-precedence",
      kind: "choice",
      options: ["`True`", "`False`"],
      code: "print(True or False and False)\n",
    },
    {
      id: "bo-short-circuit",
      kind: "choice",
      options: ["It prints `False`", "It prints `True`", "It stops with `ZeroDivisionError`", "It stops with `TypeError`"],
      code: "count = 0\nprint(count != 0 and 100 / count > 5)\n",
    },
    {
      id: "bo-count",
      kind: "output",
      code: "print(int(True), int(False))\nprint((3 > 2) + (5 > 1) + (2 > 9))\n",
    },
    {
      id: "bo-fix-vote",
      kind: "code",
      fileName: "vote.py",
      starterCode: "# In India, you can vote once you are 18.\nage = 18\ncan_vote = age > 18\nprint(can_vote)\n",
      tests: `def test_age_unchanged():
    expect_equal(age, 18)


def test_can_vote():
    expect_equal(can_vote, True)


def test_line():
    expect_equal(output(), "True\\n")
`,
    },
    {
      id: "bo-write-leap",
      kind: "code",
      fileName: "leap.py",
      starterCode:
        "# A year is a leap year if it divides by 4,\n# except years that divide by 100 but not by 400.\nyear = 1900\n",
      tests: `def test_year_unchanged():
    expect_equal(year, 1900)


def test_is_leap_is_a_bool():
    expect_equal(type(is_leap), bool)


def test_1900_is_not_leap():
    expect_equal(is_leap, False)


def test_line():
    expect_equal(output(), "1900 is a leap year: False\\n")
`,
    },
    {
      id: "bo-write-ready",
      kind: "code",
      fileName: "ready.py",
      starterCode:
        "# A model is ready to ship when its accuracy is at least 0.9,\n# its loss is below 0.5, and it has trained for at least 10,000 steps.\naccuracy = 0.91\nloss = 0.42\nsteps = 12000\n",
      tests: `def test_values_unchanged():
    expect_equal((accuracy, loss, steps), (0.91, 0.42, 12000))


def test_ready():
    expect_equal(ready, True)


def test_line():
    expect_equal(output(), "Ready: True\\n")
`,
    },
  ],
});
