import { describe, expect, it } from "vitest";
import {
  LOOKUP_START,
  LOOKUP_STEPS,
  LOOP_MAKERS,
  lookupAfter,
  loopProgram,
  loopRun,
  varsText,
} from "@/lib/viz/objects";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals added when Python in depth was written again, against real
 * Python: what functions made in a loop return, and where an attribute is
 * found.
 */

describe.skipIf(!hasPython && !process.env.CI)("the visual of functions made in a loop against Python", () => {
  it("prints what Python prints, for every way of making them, every count and both endings", () => {
    const cases = LOOP_MAKERS.flatMap((maker) =>
      [1, 2, 3, 4, 5].flatMap((n) => [false, true].map((after) => ({ maker, n, after }))),
    );
    const results = runPython(cases.map(({ maker, n, after }) => ({ code: loopProgram(maker, n, after).join("\n") })));
    cases.forEach(({ maker, n, after }, i) => {
      expect(results[i].printed, `${maker}, ${n}, ${after}`).toBe(loopRun(maker, n, after).printed + "\n");
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the attribute visual against Python", () => {
  it("finds each attribute where Python does, after every step", () => {
    const steps = Array.from({ length: LOOKUP_STEPS.length + 1 }, (_, done) => done);
    const results = runPython(
      steps.map((done) => ({
        code: [
          ...LOOKUP_START,
          ...LOOKUP_STEPS.slice(0, done),
          "print(a.watts, b.watts, Lamp.watts)",
          "print(vars(a), vars(b))",
          "print('watts' in vars(a), 'watts' in vars(b))",
        ].join("\n"),
      })),
    );
    steps.forEach((done, i) => {
      const state = lookupAfter(done);
      const [values, owns, has] = results[i].printed.trimEnd().split("\n");
      expect(values, `after ${done}`).toBe(state.reads.map((r) => r.value).join(" "));
      expect(owns, `after ${done}`).toBe(`${varsText(state.own.a)} ${varsText(state.own.b)}`);
      const own = (who: "a" | "b") => (state.reads.find((r) => r.read === `${who}.watts`)!.found === `${who}'s own` ? "True" : "False");
      expect(has, `after ${done}`).toBe(`${own("a")} ${own("b")}`);
    });
  });
});
