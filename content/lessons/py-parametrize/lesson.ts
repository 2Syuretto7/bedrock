import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-parametrize",
  title: "One test, many cases",
  dek: "Run one test over a whole table of cases with pytest.mark.parametrize, read which case failed from its name in the report, and choose the cases a wrong version cannot pass: one of each kind of input, both sides of every boundary, and the edges.",
  minutes: 45,
  teaches: [
    {
      id: "py.parametrize",
      title:
        "pytest.mark.parametrize: one test function run once for each case in a list, each case a test of its own, named by its values",
    },
    {
      id: "py.test-cases",
      title:
        "Choosing test cases: one of each kind of input, the values on each side of every boundary, and the edges, so that every likely wrong version fails a case",
    },
  ],
  requires: ["py.test-functions", "py.tuples", "py.edge-cases"],
  revisits: [
    "py.pytest-report",
    "py.off-by-one",
    "py.elif",
    "py.comparisons",
    "py.pytest-raises",
    "py.string-methods",
    "py.minimal-case",
  ],
  links: [
    {
      type: "applies",
      from: "py.tuples",
      to: "py.parametrize",
      note: "Each case in a parametrize list is a tuple, unpacked into the test's parameters in order, as a for loop unpacks a pair into two names.",
    },
    {
      type: "applies",
      from: "py.edge-cases",
      to: "py.test-cases",
      note: "The edges that broke programs while debugging, such as an empty list, zero or the last index, become cases in a test's table, so the same bug cannot come back unnoticed.",
    },
    {
      type: "applies",
      from: "py.off-by-one",
      to: "py.test-cases",
      note: "An off-by-one error moves a boundary by one, so only a case on the boundary, or right beside it, can catch one.",
    },
  ],
  tries: [
    {
      id: "pp-try-grade",
      fileName: "test_grade.py",
      code: 'import pytest\n\n\ndef grade(mark):\n    if mark >= 70:\n        return "A"\n    elif mark > 50:\n        return "B"\n    else:\n        return "C"\n\n\n@pytest.mark.parametrize("mark, want", [\n    (85, "A"),\n    (60, "B"),\n    (20, "C"),\n])\ndef test_grade(mark, want):\n    assert grade(mark) == want\n',
    },
  ],
});
