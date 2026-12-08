import { describe, expect, it } from "vitest";
import {
  DECORATIONS,
  decoratedProgram,
  decoratedRun,
  keyRepr,
  SET_START,
  SET_VALUES,
  setAdd,
  setLookUp,
  setSlots,
  setValue,
  slotOf,
  SORT_KEYS,
  SORT_WORDS,
  type SortKeyName,
  sortByKey,
  sortCall,
  SPECIAL_METHODS,
  type SpecialMethod,
  PIPE_FILTERS,
  PIPE_PULLS,
  pipelineProgram,
  pipelineRun,
  UNHASHABLE,
  VERSION_EXPRESSIONS,
  versionClass,
  versionResults,
} from "@/lib/viz/depth";
import { listRepr } from "@/lib/viz/python";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Software 1 against real Python: the slot each value of the
 * set visual starts from, what adding and looking up do, and how many
 * comparisons a list makes.
 */

/** Every value added in turn to the starting set, then each pair of values in turn. */
function addRuns(): string[][] {
  const codes = SET_VALUES.map((v) => v.code);
  const runs: string[][] = codes.map((c) => [...SET_START, c]);
  for (const a of codes) for (const b of codes) runs.push([a, b]);
  return runs;
}

/** The members after adding each value in turn to an empty set, stopping at an error. */
function membersAfter(run: readonly string[]): { members: string[]; error: string | null } {
  let members: string[] = [];
  for (const code of run) {
    const step = setAdd(members, code);
    if (step.error) return { members, error: step.error };
    members = step.members;
  }
  return { members, error: null };
}

describe("the set visual's picture", () => {
  it("keeps one member for 1, 1.0 and True, whichever came first", () => {
    expect(membersAfter(["1.0", "1", "True"]).members).toEqual(["1.0"]);
    expect(setSlots(SET_START)[3]).toEqual(["3", "11"]);
    expect(setLookUp(SET_START, "19")).toMatchObject({ slot: 3, found: false, checked: 2, listComparisons: 4 });
    expect(setLookUp(SET_START, "42")).toMatchObject({ slot: 2, found: true, checked: 1, listComparisons: 4 });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the set visual against Python", () => {
  it("starts each value from Python's own slot, hash(x) % 8", () => {
    const hashable = SET_VALUES.filter((v) => v.hash !== null);
    const [result] = runPython([
      { code: "", value: `[hash(x) % 8 for x in [${hashable.map((v) => v.code).join(", ")}]]` },
    ]);
    expect(result.value).toEqual({ ok: true, json: hashable.map((v) => slotOf(v.hash as number)) });
    const [hashes] = runPython([{ code: "", value: `[hash(x) for x in [${hashable.map((v) => v.code).join(", ")}]]` }]);
    expect(hashes.value).toEqual({ ok: true, json: hashable.map((v) => v.hash) });
  });

  it("adds what Python adds, and stops where Python stops", () => {
    const runs = addRuns();
    const results = runPython(
      runs.map((run) => ({
        code: `s = set()\nerror = None\ntry:\n${run.map((c) => `    s.add(${c})`).join("\n")}\nexcept TypeError as e:\n    error = "TypeError: " + str(e)\n`,
        value: "[len(s), repr(sorted(s, key=float)), error]",
      })),
    );
    runs.forEach((run, i) => {
      const { members, error } = membersAfter(run);
      const sorted = [...members].sort((a, b) => Number(setValue(a).equals) - Number(setValue(b).equals));
      expect(results[i].value, run.join(", ")).toEqual({
        ok: true,
        json: [members.length, `[${sorted.join(", ")}]`, error],
      });
    });
  });

  it("says what Python says when a list is looked for in a set", () => {
    const [result] = runPython([
      { code: "try:\n    [1, 2] in {3}\nexcept TypeError as e:\n    error = 'TypeError: ' + str(e)\n", value: "error" },
    ]);
    expect(result.value).toEqual({ ok: true, json: UNHASHABLE });
  });

  it("counts the comparisons a list makes, as Python makes them", () => {
    const counter = `class Counted:
    count = 0
    def __init__(self, value):
        self.value = value
    def __eq__(self, other):
        Counted.count += 1
        return self.value == other.value
`;
    const cases = SET_VALUES.map((v) => ({ members: [...SET_START, "1", "-9"], code: v.code }));
    const results = runPython(
      cases.map(({ members, code }) => ({
        code: `${counter}xs = [Counted(x) for x in [${members.join(", ")}]]\nfound = Counted(${code}) in xs\n`,
        value: "[found, Counted.count]",
      })),
    );
    cases.forEach(({ members, code }, i) => {
      const look = setLookUp(members, code);
      const found = members.some((m) => setValue(m).equals === setValue(code).equals);
      expect(results[i].value, code).toEqual({ ok: true, json: [found, look.listComparisons] });
      if (look.error === null) expect(look.found).toBe(found);
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the sorting visual against Python", () => {
  it("sorts as sorted does, with every key and both ways, and shows Python's keys", () => {
    const cases = (Object.keys(SORT_KEYS) as SortKeyName[]).flatMap((key) =>
      [false, true].map((reverse) => ({ key, reverse })),
    );
    const results = runPython(
      cases.map(({ key, reverse }) => ({
        code: `words = ${listRepr([...SORT_WORDS])}\nout = ${sortCall(key, reverse)}\nkeys = [repr((${SORT_KEYS[key].code ?? "lambda w: w"})(w)) for w in out]\n`,
        value: "[repr(out), keys]",
      })),
    );
    cases.forEach(({ key, reverse }, i) => {
      const rows = sortByKey(SORT_WORDS, key, reverse);
      expect(results[i].value, `${key} ${reverse}`).toEqual({
        ok: true,
        json: [listRepr(rows.map((r) => r.word)), rows.map((r) => keyRepr(r.key))],
      });
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the decorator visual against Python", () => {
  it("prints the trace Python prints, for every order of decorators and every n", () => {
    const cases = DECORATIONS.flatMap((decoration) => [1, 2, 3, 4, 5, 6, 7].map((n) => ({ decoration, n })));
    const results = runPython(
      cases.map(({ decoration, n }) => ({ code: decoratedProgram(decoration, n).join("\n") + "\n" })),
    );
    cases.forEach(({ decoration, n }, i) => {
      expect(results[i].report.status, `${decoration} ${n}`).toBe("ok");
      expect(results[i].printed, `${decoration} ${n}`).toBe(decoratedRun(decoration, n).printed.join("\n") + "\n");
    });
  });
});

describe("the special methods visual's picture", () => {
  it("keeps a class with no special methods to Python's defaults", () => {
    expect(versionResults([]).map((r) => r.shown)).toEqual([
      "<__main__.Version object at 0x…>",
      "False",
      "3",
      "TypeError: '<' not supported between instances of 'Version' and 'Version'",
    ]);
    expect(versionResults(["__eq__"])[2].error).toBe(true);
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the special methods visual against Python", () => {
  it("prints what Python prints, for every choice of methods", () => {
    const choices: SpecialMethod[][] = Array.from({ length: 2 ** SPECIAL_METHODS.length }, (_, mask) =>
      SPECIAL_METHODS.filter((_, i) => mask & (1 << i)),
    );
    const results = runPython(
      choices.map((methods) => ({
        code:
          versionClass(methods).join("\n") +
          "\n" +
          VERSION_EXPRESSIONS.map(
            (e) =>
              `try:\n    print(${e})\nexcept Exception as error:\n    print(type(error).__name__ + ": " + str(error))\n`,
          ).join(""),
      })),
    );
    choices.forEach((methods, i) => {
      expect(results[i].report.status, methods.join(" ")).toBe("ok");
      const printed = results[i].printed.replace(/0x[0-9a-f]+/g, "0x…");
      expect(printed, methods.join(" ")).toBe(
        versionResults(methods)
          .map((r) => r.shown)
          .join("\n") + "\n",
      );
    });
  });
});

describe("the pipeline visual's picture", () => {
  it("runs nothing until it is asked, then one value at a time", () => {
    expect(pipelineRun("keep all", 0)).toEqual([]);
    expect(pipelineRun("x % 2 == 0", 1)).toEqual([
      "numbers gives 1",
      "squares gives 1",
      "keep drops 1",
      "numbers gives 2",
      "squares gives 4",
      "keep passes 4",
      "4",
    ]);
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the pipeline visual against Python", () => {
  it("prints what Python prints, for every filter and every number of calls", () => {
    const cases = PIPE_FILTERS.flatMap((filter) =>
      Array.from({ length: PIPE_PULLS + 1 }, (_, pulls) => ({ filter, pulls })),
    );
    const results = runPython(
      cases.map(({ filter, pulls }) => ({ code: pipelineProgram(filter, pulls).join("\n") + "\n" })),
    );
    cases.forEach(({ filter, pulls }, i) => {
      expect(results[i].report.status, `${filter} ${pulls}`).toBe("ok");
      const expected = pipelineRun(filter, pulls);
      expect(results[i].printed, `${filter} ${pulls}`).toBe(expected.length ? expected.join("\n") + "\n" : "");
    });
  });
});
