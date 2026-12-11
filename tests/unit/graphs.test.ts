import { describe, expect, it } from "vitest";
import {
  curvePath,
  decadeText,
  endsText,
  evaluate,
  expandRoots,
  factorisedText,
  fraction,
  fractionText,
  lineText,
  niceCeiling,
  num,
  place,
  polynomialText,
  powerLawText,
  quadraticText,
  roots,
  straightness,
  vertexText,
} from "@/lib/viz/graphs";

/** The sums the Functions and graphs visuals show beside their graphs. */
describe("the graphs behind the Functions and graphs visuals", () => {
  it("writes fractions in lowest terms, with the sign on top", () => {
    expect(fraction(6, -4)).toEqual({ n: -3, d: 2 });
    expect(fractionText(8, 4)).toBe("2");
    expect(fractionText(-3, 6)).toBe("−1/2");
    expect(fractionText(0, -5)).toBe("0");
    expect(() => fraction(1, 0)).toThrow();
  });

  it("writes numbers with a true minus sign, and no minus zero", () => {
    expect(num(-2.5)).toBe("−2.5");
    expect(num(1 / 3)).toBe("0.33");
    expect(num(-0.001)).toBe("0");
  });

  it("writes a line from its gradient and intercept", () => {
    expect(lineText({ n: 2, d: 1 }, { n: 1, d: 1 })).toBe("y = 2x + 1");
    expect(lineText({ n: -1, d: 1 }, { n: -3, d: 1 })).toBe("y = −x − 3");
    expect(lineText({ n: 3, d: 6 }, { n: 0, d: 1 })).toBe("y = (1/2)x");
    expect(lineText({ n: 0, d: 4 }, { n: 5, d: 2 })).toBe("y = 5/2");
  });

  it("writes quadratics, expanded and with the square completed", () => {
    expect(quadraticText(1, -4, 3)).toBe("x² − 4x + 3");
    expect(quadraticText(1, 0, -9)).toBe("x² − 9");
    expect(quadraticText(1, 1, 0)).toBe("x² + x");
    expect(vertexText(1, -4)).toBe("(x − 1)² − 4");
    expect(vertexText(-2.5, 0)).toBe("(x + 2.5)²");
    expect(vertexText(0, 3)).toBe("x² + 3");
  });

  it("finds the real roots of a quadratic, smallest first", () => {
    expect(roots(1, -2, -3)).toEqual([-1, 3]);
    expect(roots(1, -6, 9)).toEqual([3]);
    expect(roots(1, 0, 4)).toEqual([]);
    const [a, b] = roots(1, 1, -1);
    expect(a * a + a - 1).toBeCloseTo(0, 12);
    expect(b * b + b - 1).toBeCloseTo(0, 12);
  });

  it("expands a polynomial from its roots, writes it both ways, and works out its values", () => {
    expect(expandRoots(1, [1, 2, 3])).toEqual([1, -6, 11, -6]);
    expect(expandRoots(-1, [0, 2])).toEqual([-1, 2, 0]);
    expect(expandRoots(1, [-2, -2, 1])).toEqual([1, 3, 0, -4]);
    expect(polynomialText([1, -6, 11, -6])).toBe("x³ − 6x² + 11x − 6");
    expect(polynomialText([-1, 2, 0])).toBe("−x² + 2x");
    expect(polynomialText([1, 0, -4, 0])).toBe("x³ − 4x");
    expect(factorisedText(1, [3, 1, 2])).toBe("(x − 1)(x − 2)(x − 3)");
    expect(factorisedText(-1, [0, 2])).toBe("−x(x − 2)");
    expect(factorisedText(1, [1, -2, -2])).toBe("(x + 2)²(x − 1)");
    expect(evaluate([1, -6, 11, -6], 1)).toBe(0);
    expect(evaluate([1, -6, 11, -6], 4)).toBe(6);
    expect(evaluate([1, 0, -4, 0], -3)).toBe(-15);
  });

  it("says which way a polynomial heads at its ends", () => {
    expect(endsText(3, 1)).toBe("falls to the left and rises to the right");
    expect(endsText(3, -1)).toBe("rises to the left and falls to the right");
    expect(endsText(2, 1)).toBe("rises at both ends");
    expect(endsText(4, -2)).toBe("falls at both ends");
  });

  it("breaks a curve where the function has no value, and never joins across the gap", () => {
    const view = { xMin: -2, xMax: 2, yMin: -5, yMax: 5 };
    const path = curvePath(
      (x) => (x === 0 ? null : 1 / x),
      view,
      (x) => x,
      (y) => y,
      4,
    );
    // Samples at −2, −1, 0, 1, 2: the gap at 0 starts a new piece.
    expect(path.match(/M/g)).toHaveLength(2);
    expect(
      curvePath(
        (x) => x,
        view,
        (x) => x,
        (y) => y,
        4,
      ).match(/M/g),
    ).toHaveLength(1);
  });

  it("places values on log axes, and finds which curves they straighten", () => {
    expect(place("log", 1000)).toBeCloseTo(3, 12);
    expect(place("linear", 7)).toBe(7);
    const square = (x: number) => x ** 2;
    const doubling = (x: number) => 2 ** x;
    expect(straightness(square, "linear", "linear", 0.1, 10).straight).toBe(false);
    expect(straightness(square, "linear", "log", 0.1, 10).straight).toBe(false);
    const both = straightness(square, "log", "log", 0.1, 10);
    expect(both.straight).toBe(true);
    expect(both.gradient).toBeCloseTo(2, 9);
    const root = straightness((x) => 100 * x ** -0.5, "log", "log", 0.1, 10);
    expect(root.straight).toBe(true);
    expect(root.gradient).toBeCloseTo(-0.5, 9);
    const semi = straightness(doubling, "linear", "log", 0.1, 10);
    expect(semi.straight).toBe(true);
    expect(semi.gradient).toBeCloseTo(Math.log10(2), 9);
    expect(straightness(doubling, "log", "log", 0.1, 10).straight).toBe(false);
    expect(straightness(doubling, "linear", "linear", 0.1, 10).straight).toBe(false);
    expect(straightness((x) => x, "linear", "linear", 0.1, 10)).toEqual({ straight: true, gradient: 1 });
  });

  it("labels powers of ten, tops ordinary axes, and writes power laws", () => {
    expect([-4, -3, -1, 0, 1, 3, 4, 6].map(decadeText)).toEqual([
      "10⁻⁴",
      "0.001",
      "0.1",
      "1",
      "10",
      "1000",
      "10⁴",
      "10⁶",
    ]);
    expect([1, 1.05, 57.7, 100, 1000, 59049, 0.3].map(niceCeiling)).toEqual([1, 2, 100, 100, 1000, 100000, 0.5]);
    expect([2, 1, 0, -2, 0.5, -0.5, 2.5].map(powerLawText)).toEqual([
      "y = x^2",
      "y = x",
      "y = 1",
      "y = x^(−2)",
      "y = x^(0.5)",
      "y = x^(−0.5)",
      "y = x^(2.5)",
    ]);
  });
});
