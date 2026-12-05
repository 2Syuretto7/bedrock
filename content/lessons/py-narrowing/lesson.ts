import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-narrowing",
  title: "Narrowing a bug down",
  dek: "Find where a long run goes wrong by halving: check the middle, keep the half where the fault must begin, and a thousand steps come down to one in ten checks; then shrink a failing input until nothing smaller fails, and keep it as a test.",
  minutes: 50,
  teaches: [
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
  requires: ["py.assertions", "py.print-debugging", "py.edge-cases", "py.search"],
  revisits: [
    "py.json-lines",
    "ex.logarithms",
    "py.while",
    "py.slicing",
    "py.invariants",
    "py.off-by-one",
    "py.bad-lines",
    "py.loop-counting",
  ],
  links: [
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
      id: "nb-try-halve",
      fileName: "halve.py",
      code: 'run = [n * n for n in range(1, 1001)]\nrun[613] = -1  # the fault starts here and stays\nfor n in range(614, 1000):\n    run[n] = -run[n]\n\nlow, high = 0, len(run) - 1\nchecks = 0\nwhile low < high:\n    middle = (low + high) // 2\n    checks += 1\n    if run[middle] < 0:\n        high = middle\n    else:\n        low = middle + 1\nprint("first bad index:", low, "after", checks, "checks")\n',
    },
  ],
});
