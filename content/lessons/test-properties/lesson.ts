import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "test-properties",
  title: "Property-based testing",
  dek: "Every test so far checked a few inputs chosen by hand, and a bug can hide between them. Learn to state facts that must hold for every input, such as a round trip that gives back what went in or a fast version that agrees with a slow one, then let Hypothesis generate hundreds of inputs and shrink any that fails to the simplest that still does.",
  minutes: 50,
  teaches: [
    {
      id: "test.properties",
      title:
        "Properties, facts true for every input: a round trip, decode(encode(x)) == x; an invariant the output keeps, such as its length or its items; idempotence, f(f(x)) == f(x); an oracle, a slow and obviously right version the fast one must agree with; and a metamorphic relation between two runs, such as a total that does not change when the input is shuffled; why one property rarely pins a function down, so a sort is checked both for order and for the same items; and checking a property by hand on many random inputs from a seeded generator",
    },
    {
      id: "test.hypothesis",
      title:
        "Hypothesis, generated inputs and shrinking: @given with strategies such as st.integers, st.floats, st.text, st.lists and st.sampled_from, with bounds; a hundred examples a test by default, set by @settings(max_examples=...); @example for an input always tried; assume() to throw an input away; floats that include nan and infinity unless told otherwise; and shrinking, which turns a failing input into the simplest that still fails, short lists and small numbers towards zero, so the report shows the bug rather than the noise",
    },
  ],
  requires: ["test.levels", "py.test-cases", "py.minimal-case"],
  revisits: [
    "test.doubles",
    "py.parametrize",
    "py.edge-cases",
    "py.float-comparison",
    "py.decorators",
    "py.json",
    "ds.merge-sort",
  ],
  links: [
    {
      type: "formalises",
      from: "py.minimal-case",
      to: "test.hypothesis",
      note: "Shrinking is the search for the smallest failing case done by a program: delete a piece, make a number smaller, and keep the change whenever the test still fails.",
    },
    {
      type: "contrasts",
      from: "py.parametrize",
      to: "test.properties",
      note: "A parametrized test checks the cases someone thought of; a property is checked on inputs nobody chose, which is where the cases nobody thought of are.",
    },
    {
      type: "applies",
      from: "ds.merge-sort",
      to: "test.properties",
      note: "A merge of two sorted lists has an obvious oracle, sorted(a + b), so a fast merge can be checked against it on thousands of random pairs.",
    },
  ],
  tries: [
    {
      id: "pr-try-random",
      fileName: "properties.py",
      code: 'import random\n\n\ndef dedupe(items):\n    """Each item once, in the order first seen."""\n    seen = set()\n    out = []\n    for item in items:\n        if item not in seen:\n            seen.add(item)\n            out.append(item)\n    return out\n\n\nrng = random.Random(7)\nfor trial in range(500):\n    items = [rng.randint(0, 5) for _ in range(rng.randint(0, 8))]\n    out = dedupe(items)\n    assert len(out) == len(set(out)), items\n    assert set(out) == set(items), items\n    assert dedupe(out) == out, items\nprint("500 random lists, every property held")\n',
    },
  ],
});
