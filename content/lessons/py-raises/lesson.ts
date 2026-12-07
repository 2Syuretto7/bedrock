import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-raises",
  title: "Testing errors and floats",
  dek: "Two things a plain assert cannot test: that code raises the error it promises, which pytest.raises checks, with the message if you ask; and a float answer, which == judges too strictly and pytest.approx judges within a tolerance.",
  minutes: 45,
  teaches: [
    {
      id: "py.pytest-raises",
      title:
        "pytest.raises: a with block that passes only when the code inside it raises the named error or a kind of it, with match= to check its message",
    },
    {
      id: "py.pytest-approx",
      title:
        "pytest.approx: comparing floats within a tolerance, a millionth of the expected value unless rel= or abs= says otherwise, and lists of floats item by item",
    },
  ],
  requires: ["py.test-functions", "py.raise", "py.float-comparison"],
  revisits: [
    "py.pytest-report",
    "py.try-except",
    "py.error-types",
    "py.float-representation",
    "py.conversion",
    "py.dicts",
  ],
  links: [
    {
      type: "applies",
      from: "py.raise",
      to: "py.pytest-raises",
      note: "A function that raises on bad input makes a promise about it, and pytest.raises is the test that holds it to that promise.",
    },
    {
      type: "contrasts",
      from: "py.try-except",
      to: "py.pytest-raises",
      note: "A try and except lets a program carry on when an error comes; pytest.raises fails the test when the error does not come.",
    },
    {
      type: "applies",
      from: "py.float-comparison",
      to: "py.pytest-approx",
      note: "An assert with pytest.approx is math.isclose written into a test, with a tolerance chosen for tests and shown in the report.",
    },
  ],
  tries: [
    {
      id: "pr-try-age",
      fileName: "test_age.py",
      code: 'import pytest\n\n\ndef parse_age(text):\n    age = int(text)\n    if age > 150:\n        raise ValueError(f"age {age} is too large")\n    return age\n\n\ndef test_plain():\n    assert parse_age("42") == 42\n\n\ndef test_not_a_number():\n    with pytest.raises(ValueError):\n        parse_age("forty")\n\n\ndef test_negative():\n    with pytest.raises(ValueError, match="negative"):\n        parse_age("-3")\n',
    },
  ],
});
