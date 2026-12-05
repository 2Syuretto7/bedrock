import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-inspect",
  title: "Looking inside a program",
  dek: "See what a running program really holds: probes with repr, an f-string's = and type, which show the quotes and types a plain print hides; then assert, a check that stops the program the moment a fact it relies on turns false, close to the cause.",
  minutes: 45,
  teaches: [
    {
      id: "py.print-debugging",
      title:
        'Probes: printing repr(x), f"{x=}" and type(x) to see what a value really is, where a plain print hides it',
    },
    {
      id: "py.assertions",
      title:
        "assert: a check that stops the program with an AssertionError and a message the moment a fact turns false",
    },
  ],
  requires: ["py.f-strings", "py.types", "py.program-state", "py.raise"],
  revisits: [
    "py.json",
    "py.files-read",
    "py.none",
    "py.return",
    "py.conversion",
    "py.comparisons",
    "py.split-join",
    "py.invariants",
    "py.edge-cases",
    "py.try-except",
  ],
  links: [
    {
      type: "applies",
      from: "py.json",
      to: "py.print-debugging",
      note: "A number key that comes back from JSON prints as the same digits as the number it was, so a probe of its repr and type shows it came back as text.",
    },
    {
      type: "contrasts",
      from: "py.raise",
      to: "py.assertions",
      note: "An assert checks the program's own logic and is skipped when Python runs with -O; raise reports bad input from outside, which must be checked every time.",
    },
    {
      type: "applies",
      from: "py.invariants",
      to: "py.assertions",
      note: "An assert at the top of a loop's body checks its invariant on every pass, and stops the program on the first pass where it fails.",
    },
  ],
  tries: [
    {
      id: "ip-try-probe",
      fileName: "probe.py",
      code: 'def average_length(text):\n    words = text.split(" ")\n    total = 0\n    for w in words:\n        total += len(w)\n    return total / len(words)\n\nprint(average_length("the  cat sat"))\n',
    },
  ],
});
