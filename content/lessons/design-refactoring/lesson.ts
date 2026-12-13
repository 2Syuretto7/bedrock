import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-refactoring",
  title: "Refactoring",
  dek: "Code that works still has to change, and its shape decides how hard that is. Learn to change the shape without changing what it does: pin its behaviour down with tests first, then move in steps small enough that a failing test points at the one that broke it. And learn the smells that say which step to take.",
  minutes: 50,
  teaches: [
    {
      id: "design.refactoring",
      title:
        "Refactoring in small steps under tests: a refactoring changes the structure of code and not its behaviour; code without tests first gets characterisation tests, which pin what it does now, quirks and bugs included; then each step is small, such as renaming, extracting or inlining a function, or replacing a conditional with a lookup, and the tests run after every one; a step that turns a test red is undone, not debugged; a commit either refactors or changes behaviour, never both; and before a feature, the code is first refactored so that the feature is an easy change",
    },
    {
      id: "design.code-smells",
      title:
        "Code smells and the refactoring each calls for: duplicated code calls for extracting a function; a long function for extracting its parts; a long parameter list, or a data clump of values that always travel together, for a parameter object, such as a dataclass; primitive obsession, plain strings or numbers standing for a richer idea, for a small class or an Enum; feature envy, a function more interested in another object's data than its own, for moving it there; shotgun surgery, one change touching many files, for gathering what changes together into one place; an if chain on a kind for a lookup or a strategy; and magic numbers for named constants; a smell is a reason to look, not a rule to obey",
    },
  ],
  requires: ["design.functions", "design.naming", "py.tdd", "py.test-functions"],
  revisits: [
    "py.parametrize",
    "py.dataclasses",
    "py.mutants",
    "py.git-commits",
    "design.patterns",
    "design.dependency-injection",
    "design.pure-functions",
    "design.comments",
    "design.coupling",
  ],
  links: [
    {
      type: "applies",
      from: "py.tdd",
      to: "design.refactoring",
      note: "Refactor is the third step of red, green, refactor: tidying the code while every test stays green.",
    },
    {
      type: "applies",
      from: "design.code-smells",
      to: "design.refactoring",
      note: "Each smell names the refactoring that removes it, so the smell decides the next small step.",
    },
    {
      type: "applies",
      from: "design.patterns",
      to: "design.code-smells",
      note: "An if chain that picks behaviour by kind is cured by a lookup of functions, which is a strategy chosen by name.",
    },
    {
      type: "applies",
      from: "design.comments",
      to: "design.code-smells",
      note: "A comment that explains what a block does is often a function waiting to be extracted and named.",
    },
  ],
  tries: [
    {
      id: "rf-try-round",
      fileName: "legacy.py",
      code: "def legacy_round(x):\n    return int(x + 0.5)\n\n\nfor x in [2.5, 3.5, -1.5, 0.4]:\n    print(x, legacy_round(x), round(x))\n",
    },
  ],
});
