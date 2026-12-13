import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-apis",
  title: "API design",
  dek: "A library's interface is a promise to every program that calls it, most of which its author will never see. Learn to keep that interface small and hard to misuse, with keyword-only options, enums instead of magic strings and one type of answer, and to change it later by the rules of semantic versioning, warning callers before anything they depend on goes away.",
  minutes: 50,
  teaches: [
    {
      id: "design.api-design",
      title:
        "Designing a library's interface, small and hard to misuse: few functions, each doing a lot, with sensible defaults so that the common case is one short call; options made keyword-only, after a bare *, so that a call says what each value means and a boolean can never land in the wrong place; parameters whose names may change made positional-only, before a /; a fixed set of choices given as an Enum rather than strings; one type of answer, never a list sometimes and None or False at other times; arguments checked at the public boundary, with errors naming the argument; and the same names and order of arguments across the library, so that nothing surprises a caller who knows one function",
    },
    {
      id: "design.versioning",
      title:
        "Versioning and changing an API without breaking callers: semantic versioning numbers releases MAJOR.MINOR.PATCH, a patch for a fix, a minor release for something added that every existing call survives, and a major release for any change an existing caller could notice, such as a function or parameter removed or renamed, a default or a return type changed, or positional parameters reordered; while the major number is 0, anything may change; a name on its way out is kept working for a while, raising a DeprecationWarning with stacklevel=2 so that the warning points at the caller's line, and removed only in the next major release; and callers pin a range such as >=1.4,<2",
    },
  ],
  requires: ["design.abstraction", "design.contracts", "py.keyword-args", "py.default-args"],
  revisits: [
    "design.error-design",
    "design.naming",
    "design.refactoring",
    "design.code-smells",
    "py.star-args",
    "py.dataclasses",
    "py.environments",
    "py.type-hints",
  ],
  links: [
    {
      type: "applies",
      from: "design.contracts",
      to: "design.versioning",
      note: "A public function's contract is what a release must keep: a minor release may only weaken its preconditions and strengthen its postconditions.",
    },
    {
      type: "applies",
      from: "design.code-smells",
      to: "design.api-design",
      note: "Primitive obsession and long parameter lists are as much smells in an interface as inside a function, and cost every caller.",
    },
    {
      type: "contrasts",
      from: "design.refactoring",
      to: "design.versioning",
      note: "A refactoring inside a library changes nothing a caller can see; renaming something public is a change of interface, which a version number must announce.",
    },
    {
      type: "applies",
      from: "py.environments",
      to: "design.versioning",
      note: "The version ranges a project pins in its requirements are read against the library's semantic versions.",
    },
  ],
  tries: [
    {
      id: "ap-try-keywords",
      fileName: "save.py",
      code: 'def save(model, path, *, overwrite=False, compress=True):\n    return f"saving to {path}, overwrite={overwrite}, compress={compress}"\n\n\nprint(save("model", "out.pt", overwrite=True))\nprint(save("model", "out.pt", True))\n',
    },
  ],
});
