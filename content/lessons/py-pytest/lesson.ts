import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-pytest",
  title: "Your first tests",
  dek: "A test is a small function that calls your code with an input you chose and asserts what it should give. pytest finds every test in a file, runs each on its own, and reports which failed, with the value each side of the assert had.",
  minutes: 45,
  teaches: [
    {
      id: "py.test-functions",
      title:
        "A test: a function whose name starts with test_, in a file named test_*.py, that calls the code and asserts what it should give, which pytest finds and runs on its own",
    },
    {
      id: "py.pytest-report",
      title:
        "pytest's report: a dot for each test that passed and F for each that failed, the failing assert with the value each side had, and the summary line",
    },
  ],
  requires: ["py.assertions", "py.def", "py.return", "py.minimal-case"],
  revisits: ["py.edge-cases", "py.silent-bugs", "py.tracebacks", "py.int-float", "py.error-types"],
  links: [
    {
      type: "applies",
      from: "py.assertions",
      to: "py.test-functions",
      note: "A test is an assert put in a function of its own, so pytest can run it again every time the code changes.",
    },
    {
      type: "applies",
      from: "py.minimal-case",
      to: "py.test-functions",
      note: "The smallest failing case, once found, is kept as a test, so the bug it shows cannot come back unnoticed.",
    },
    {
      type: "contrasts",
      from: "py.tracebacks",
      to: "py.pytest-report",
      note: "A traceback says where an error was raised; pytest's report of a failed assert also shows the value each side had, so it says what went wrong.",
    },
  ],
  tries: [
    {
      id: "pt-try-digits",
      fileName: "test_digits.py",
      code: "def last_digit(n):\n    return n % 10\n\n\ndef test_positive():\n    assert last_digit(1234) == 4\n\n\ndef test_zero():\n    assert last_digit(0) == 0\n\n\ndef test_negative():\n    assert last_digit(-17) == 7\n",
    },
  ],
});
