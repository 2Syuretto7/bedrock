import { describe, expect, it } from "vitest";
import { apply, bitsOf, circleStep, OPS, pattern, popcount, range, signed } from "@/lib/viz/bits";
import { hasPython, runPython } from "./support/python";

/**
 * The bit lab of Bits and integers against Python, masked to eight bits as
 * the lesson says to: each operation's result, the true answer read each
 * way, and whether it fits; and the helpers the lesson's generators use.
 */

const PYTHON: Record<(typeof OPS)[number], string> = {
  "a & b": "ua & ub",
  "a | b": "ua | ub",
  "a ^ b": "ua ^ ub",
  "a & ~b": "ua & ~ub",
  "~a": "0xFF ^ ua",
  "a << 1": "ua << 1",
  "a >> 1": "ua >> 1",
  "a + b": "ua + ub",
  "-a": "-ua",
};
const SIGNED: Record<(typeof OPS)[number], string> = {
  "a & b": "s(ua & ub)",
  "a | b": "s(ua | ub)",
  "a ^ b": "s(ua ^ ub)",
  "a & ~b": "s(ua & ~ub & 0xFF)",
  "~a": "~sa",
  "a << 1": "sa << 1",
  "a >> 1": "s(ua >> 1)",
  "a + b": "sa + sb",
  "-a": "-sa",
};

const VALUES = [0, 1, 2, 5, 37, 64, 100, 127, 128, 129, 200, 254, 255];

describe.runIf(hasPython)("the bit lab", () => {
  const cases = OPS.flatMap((op) => VALUES.flatMap((a) => VALUES.map((b) => ({ op, a, b }))));

  // Every case runs in one Python process, which takes a second or two alone and longer while the
  // bank's checks keep every core busy beside it, so the test has longer than the default five seconds.
  it(
    "gives each operation's eight bits, its true answers and whether they fit, as Python works them out",
    {
      timeout: 30_000,
    },
    () => {
      const results = runPython(
        cases.map(({ op, a, b }) => ({
          code: `ua, ub = ${a}, ${b}\ns = lambda u: u - 256 if u >= 128 else u\nsa, sb = s(ua), s(ub)\n`,
          value: `[(${PYTHON[op]}) & 0xFF, ${PYTHON[op]}, ${SIGNED[op]}, 0 <= ${PYTHON[op]} <= 255, -128 <= ${SIGNED[op]} <= 127]`,
        })),
      );
      cases.forEach(({ op, a, b }, i) => {
        const out = apply(op, a, b, 8);
        expect(results[i].value, `${op} with ${a} and ${b}`).toEqual({
          ok: true,
          json: [out.bits, out.unsignedTrue, out.signedTrue, out.unsignedFits, out.signedFits],
        });
      });
    },
  );

  it("reads and writes patterns as Python's masks and formats do", () => {
    const xs = [-300, -129, -128, -5, -1, 0, 1, 77, 127, 128, 255, 256, 1000];
    const results = runPython(
      xs.map((x) => ({
        code: "",
        value: `[${x} & 0xFF, f"{${x} & 0xFF:08b}", (lambda u: u - 256 if u >= 128 else u)(${x} & 0xFF), bin(${x} & 0xFF).count("1")]`,
      })),
    );
    xs.forEach((x, i) => {
      expect(results[i].value, String(x)).toEqual({
        ok: true,
        json: [pattern(x, 8), bitsOf(x, 8), signed(x, 8), popcount(pattern(x, 8))],
      });
    });
  });
});

describe("the ranges of n bits", () => {
  it("hold 2ⁿ values, one more negative than positive when signed", () => {
    for (const n of [4, 8, 16, 32, 52]) {
      const [umin, umax] = range(n, false);
      const [smin, smax] = range(n, true);
      expect(umax - umin + 1).toBe(2 ** n);
      expect(smax - smin + 1).toBe(2 ** n);
      expect(-smin).toBe(smax + 1);
    }
  });
});

describe.runIf(hasPython)("the circle of four bits", () => {
  it("lands each sum and difference where Python's masked arithmetic does, and flags each overflow", () => {
    const cases = (["+", "−"] as const).flatMap((op) =>
      Array.from({ length: 16 }, (_, a) => Array.from({ length: 16 }, (_, b) => ({ op, a, b }))).flat(),
    );
    const results = runPython(
      cases.map(({ op, a, b }) => {
        const py = op === "+" ? "+" : "-";
        return {
          code: `ua, ub = ${a}, ${b}\ns = lambda u: u - 16 if u >= 8 else u\nsa, sb = s(ua), s(ub)\n`,
          value: `[(ua ${py} ub) & 0xF, ua ${py} ub, sa ${py} sb, not 0 <= ua ${py} ub <= 15, not -8 <= sa ${py} sb <= 7]`,
        };
      }),
    );
    cases.forEach(({ op, a, b }, i) => {
      const out = circleStep(op, a, b, 4);
      expect(results[i].value, `${a} ${op} ${b}`).toEqual({
        ok: true,
        json: [out.bits, out.unsignedTrue, out.signedTrue, out.unsignedOverflow, out.signedOverflow],
      });
    });
  });
});
