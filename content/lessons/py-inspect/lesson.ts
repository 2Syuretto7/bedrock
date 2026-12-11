import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-inspect",
  title: "Finding a bug",
  dek: "Four ways to find where a program goes wrong: probes that show what a value really is, asserts that stop the program the moment a fact turns false, halving a long run until one step is left, and shrinking a failing input until nothing smaller fails.",
  minutes: 60,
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
    {
      id: "py.bisect-debugging",
      title:
        "Halving to find a bug: check the middle of the steps or the records in doubt, keep the half where it goes wrong, and repeat",
    },
    {
      id: "py.minimal-case",
      title: "The smallest failing case: shrink a failing input until no smaller one fails, and keep it as a test",
    },
  ],
  requires: ["py.f-strings", "py.types", "py.program-state", "py.raise", "py.edge-cases", "py.search"],
  revisits: [
    "py.json",
    "py.json-lines",
    "py.files-read",
    "py.none",
    "py.return",
    "py.conversion",
    "py.comparisons",
    "py.split-join",
    "py.invariants",
    "py.off-by-one",
    "py.try-except",
    "py.bad-lines",
    "py.while",
    "py.slicing",
    "py.loop-counting",
    "ex.logarithms",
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
    {
      type: "applies",
      from: "ex.logarithms",
      to: "py.bisect-debugging",
      note: "Each check halves what is left, so n steps come down to one after about log₂ n checks: a thousand steps need only ten.",
    },
    {
      type: "applies",
      from: "py.invariants",
      to: "py.bisect-debugging",
      note: "Halving keeps one fact true on every pass, that the first bad step lies from lo to hi; when the two meet, that fact names the step.",
    },
    {
      type: "applies",
      from: "py.json-lines",
      to: "py.bisect-debugging",
      note: "A log of one JSON record a line can be read at any line, so a program can halve it to find the first record that breaks a check.",
    },
  ],
  tries: [
    {
      id: "ip-try-probe",
      fileName: "probe.py",
      code: 'def average_length(text):\n    words = text.split(" ")\n    total = 0\n    for w in words:\n        total += len(w)\n    return total / len(words)\n\nprint(average_length("the  cat sat"))\n',
    },
    {
      id: "nb-try-halve",
      fileName: "halve.py",
      code: 'run = [n * n for n in range(1, 1001)]\nrun[613] = -1  # the fault starts here and stays\nfor n in range(614, 1000):\n    run[n] = -run[n]\n\nlow, high = 0, len(run) - 1\nchecks = 0\nwhile low < high:\n    middle = (low + high) // 2\n    checks += 1\n    if run[middle] < 0:\n        high = middle\n    else:\n        low = middle + 1\nprint("first bad index:", low, "after", checks, "checks")\n',
    },
  ],
});
