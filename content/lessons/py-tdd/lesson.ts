import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-tdd",
  title: "Tests first",
  dek: "Write the test before the code: a test that fails, then the least code that passes it, then tidy, one small case at a time; and check how good a file of tests is by planting small bugs, mutants, and seeing which of them some test catches.",
  minutes: 50,
  teaches: [
    {
      id: "py.tdd",
      title:
        "Tests first: write a test that fails, the least code that passes it, then tidy with every test still passing (red, green, refactor), a case at a time",
    },
    {
      id: "py.mutants",
      title:
        "Planted bugs: a mutant is the code with one small change; a test that fails on it catches it, and a mutant no test catches shows a missing case, unless it changes nothing at all",
    },
  ],
  requires: ["py.test-cases", "py.parametrize", "py.test-functions"],
  revisits: [
    "py.pytest-approx",
    "py.pytest-raises",
    "py.fixtures",
    "py.builtin-fixtures",
    "py.silent-bugs",
    "py.minimal-case",
    "py.boolean-logic",
    "py.off-by-one",
    "py.f-strings",
  ],
  links: [
    {
      type: "applies",
      from: "py.minimal-case",
      to: "py.tdd",
      note: "Each step of writing tests first adds the smallest case the code does not handle yet, as a minimal case is the smallest input that still shows a bug.",
    },
    {
      type: "applies",
      from: "py.test-cases",
      to: "py.mutants",
      note: "A mutant that every test passes points at the case the table is missing: the input where the mutant and the right code part ways.",
    },
    {
      type: "contrasts",
      from: "py.silent-bugs",
      to: "py.mutants",
      note: "A silent bug is wrong code that nothing notices; a mutant is wrong code planted on purpose, to find out whether the tests would notice.",
    },
  ],
  tries: [
    {
      id: "td-try-ordinal",
      fileName: "test_ordinal.py",
      code: 'def ordinal(n):\n    return str(n)\n\n\ndef test_first():\n    assert ordinal(1) == "1st"\n\n\ndef test_second():\n    assert ordinal(2) == "2nd"\n\n\ndef test_third():\n    assert ordinal(3) == "3rd"\n\n\ndef test_fourth():\n    assert ordinal(4) == "4th"\n',
    },
  ],
});
