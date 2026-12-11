import { describe, expect, it } from "vitest";
import {
  LOOKUP_START,
  LOOKUP_STEPS,
  LOOP_MAKERS,
  lookupAfter,
  loopProgram,
  mroProgram,
  mroRun,
  loopRun,
  TYPED_CALLS,
  typedProgram,
  varsText,
  withProgram,
  withRun,
} from "@/lib/viz/objects";
import { hasMypy, runMypy } from "./support/mypy";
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
      const own = (who: "a" | "b") =>
        state.reads.find((r) => r.read === `${who}.watts`)!.found === `${who}'s own` ? "True" : "False";
      expect(has, `after ${done}`).toBe(`${own("a")} ${own("b")}`);
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the method order visual against Python", () => {
  it("prints D's order and the hellos that run, for every choice of definers, with and without super()", () => {
    const choices = [false, true].flatMap((B) =>
      [false, true].flatMap((C) =>
        [false, true].flatMap((D) => [false, true].map((chained) => ({ defines: { B, C, D }, chained }))),
      ),
    );
    const results = runPython(choices.map((choice) => ({ code: mroProgram(choice).join("\n") })));
    choices.forEach((choice, i) => {
      expect(results[i].printed, JSON.stringify(choice)).toBe(mroRun(choice).printed + "\n");
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the with visual against Python", () => {
  it("prints what Python prints, for one manager or two, with and without an error, swallowed or not", () => {
    const choices = [false, true].flatMap((nested) =>
      [false, true].flatMap((raises) => [false, true].map((swallows) => ({ nested, raises, swallows }))),
    );
    const results = runPython(choices.map((choice) => ({ code: withProgram(choice).join("\n") })));
    choices.forEach((choice, i) => {
      expect(results[i].printed, JSON.stringify(choice)).toBe(withRun(choice).join("\n") + "\n");
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the type checking visual against mypy and Python", () => {
  it("reports what mypy reports on each call, and prints what Python prints", async () => {
    expect(hasMypy, "mypy is needed to check the type checking visual").toBe(true);
    const reports = await runMypy(TYPED_CALLS.map((c) => typedProgram(c.call).join("\n") + "\n"));
    TYPED_CALLS.forEach((c, i) => {
      const errors = reports[i].filter((r) => r.severity === "error");
      expect(
        errors.map((r) => ({ line: r.line, message: r.message, code: r.code })),
        c.call,
      ).toEqual(c.mypy ? [{ line: 4, ...c.mypy }] : []);
    });
    const runs = runPython(
      TYPED_CALLS.map((c) => ({
        code: [
          ...typedProgram(c.call).slice(0, 3),
          "try:",
          `    print(${c.call})`,
          "except Exception as e:",
          '    print(f"{type(e).__name__}: {e}")',
        ].join("\n"),
      })),
    );
    TYPED_CALLS.forEach((c, i) => expect(runs[i].printed, c.call).toBe(c.python + "\n"));
  });
});
