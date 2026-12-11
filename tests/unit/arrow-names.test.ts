import { describe, expect, it } from "vitest";
import { tipNames } from "@/components/viz/arrow";

/**
 * Arrows drawn together on a plane never draw one name over another: where
 * tips meet, as x and Ax do when x has eigenvalue 1, the first arrow there
 * carries both names.
 */
describe("the names of arrows that meet", () => {
  it("joins the names of arrows ending at one point, and leaves the others alone", () => {
    expect(
      tipNames([
        [[2, 1], "Ax"],
        [[2, 1], "x"],
      ]),
    ).toEqual(["Ax = x", undefined]);
    expect(
      tipNames([
        [[1, 2], "u"],
        [[-2, -4], "v"],
        [[-1, -2], "u + v"],
        [[-1, -2], "cu"],
      ]),
    ).toEqual(["u", "v", "u + v = cu", undefined]);
  });

  it("counts points a rounding apart as one, and ignores arrows not drawn", () => {
    expect(
      tipNames([
        [[1, 0], "a₁"],
        [[0.1 + 0.2 + 0.7, 0], "projection"],
        [[1, 0], undefined],
        [[1, 0], "q₁"],
      ]),
    ).toEqual(["a₁ = projection = q₁", undefined, undefined, undefined]);
    expect(
      tipNames([
        [[1, 0], undefined],
        [[1, 0], "x"],
      ]),
    ).toEqual([undefined, "x"]);
  });
});
