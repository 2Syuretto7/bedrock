/**
 * Abstraction and modules, worked out for its visual: one interface, three
 * implementations behind it, and three callers. A caller that keeps to the
 * interface prints the same whichever implementation it gets; one that
 * reaches inside breaks when the inside changes; and one that leans on an
 * order nobody promised changes its answer, as Hyrum's law says some
 * caller always will. tests/unit/viz-design.test.ts runs every pair in
 * real Python. Pure, and safe to send to the browser.
 */

export const TALLY_KINDS = ["a dict of counts", "a list of every item", "a Counter"] as const;
export type TallyKind = (typeof TALLY_KINDS)[number];

export const TALLY_CALLERS = ["uses the interface", "reaches inside", "relies on tie order"] as const;
export type TallyCaller = (typeof TALLY_CALLERS)[number];

/** The class, as each implementation writes it. Every one keeps the same four public methods. */
export function tallyLines(kind: TallyKind): string[] {
  switch (kind) {
    case "a dict of counts":
      return [
        "class Tally:",
        "    def __init__(self):",
        "        self._counts = {}",
        "",
        "    def add(self, item):",
        "        self._counts[item] = self._counts.get(item, 0) + 1",
        "",
        "    def count(self, item):",
        "        return self._counts.get(item, 0)",
        "",
        "    def total(self):",
        "        return sum(self._counts.values())",
        "",
        "    def most_common(self):",
        "        return sorted(self._counts.items(), key=lambda pair: -pair[1])",
      ];
    case "a list of every item":
      return [
        "class Tally:",
        "    def __init__(self):",
        "        self._items = []",
        "",
        "    def add(self, item):",
        "        self._items.append(item)",
        "",
        "    def count(self, item):",
        "        return self._items.count(item)",
        "",
        "    def total(self):",
        "        return len(self._items)",
        "",
        "    def most_common(self):",
        "        names = sorted(set(self._items))",
        "        pairs = [(name, self._items.count(name)) for name in names]",
        "        return sorted(pairs, key=lambda pair: -pair[1])",
      ];
    case "a Counter":
      return [
        "from collections import Counter",
        "",
        "",
        "class Tally:",
        "    def __init__(self):",
        "        self._seen = Counter()",
        "",
        "    def add(self, item):",
        "        self._seen[item] += 1",
        "",
        "    def count(self, item):",
        "        return self._seen[item]",
        "",
        "    def total(self):",
        "        return self._seen.total()",
        "",
        "    def most_common(self):",
        "        return self._seen.most_common()",
      ];
  }
}

/** The drinks every caller adds: tea and coffee tie on two each. */
const SETUP = ["t = Tally()", 'for drink in ["tea", "coffee", "tea", "chai", "coffee"]:', "    t.add(drink)"];

/** The caller, the same lines whatever Tally keeps inside. */
export function callerLines(caller: TallyCaller): string[] {
  switch (caller) {
    case "uses the interface":
      return [...SETUP, 'print(t.count("tea"), t.count("water"), t.total())'];
    case "reaches inside":
      return [...SETUP, 'print(t._counts["tea"])'];
    case "relies on tie order":
      return [...SETUP, "print(t.most_common()[0])"];
  }
}

export type TallyRun = {
  /** What the caller prints, then the last line of the traceback if it stops with an error. */
  printed: string[];
  outcome: "same" | "broken" | "changed";
  note: string;
};

/** What the caller prints with this implementation behind the interface, and why. */
export function tallyRun(kind: TallyKind, caller: TallyCaller): TallyRun {
  if (caller === "uses the interface")
    return {
      printed: ["2 0 5"],
      outcome: "same",
      note: "The caller uses only add, count and total, which every implementation keeps, so it prints the same whatever Tally keeps inside.",
    };
  if (caller === "reaches inside") {
    if (kind === "a dict of counts")
      return {
        printed: ["2"],
        outcome: "same",
        note: "It works, for now: _counts happens to exist in this implementation. The leading underscore said it was not part of the interface.",
      };
    return {
      printed: ["AttributeError: 'Tally' object has no attribute '_counts'. Did you mean: 'count'?"],
      outcome: "broken",
      note: "This implementation keeps its data under another name, so the caller that read _counts directly breaks, though nothing in the interface changed.",
    };
  }
  if (kind === "a list of every item")
    return {
      printed: ["('coffee', 2)"],
      outcome: "changed",
      note: "Tea and coffee tie on 2. This implementation sorts names first, so coffee comes first. most_common promised highest count first and nothing about ties, but the caller relied on the order it saw: Hyrum's law.",
    };
  return {
    printed: ["('tea', 2)"],
    outcome: "same",
    note: "Tea and coffee tie on 2, and this implementation keeps the order items were first added, so tea comes first. Nothing promised that, and another implementation may differ.",
  };
}
