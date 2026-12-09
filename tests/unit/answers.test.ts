import { describe, expect, it } from "vitest";
import { checkAnswer, MAX_WRITTEN, parseAnswer, readNumber } from "@/engine/assess/answers";
import { blankAnswer } from "@/engine/assess/blank";

describe("reading a typed number", () => {
  it("reads whole numbers, decimals, minus signs and digit groups", () => {
    expect(readNumber("6")).toBe(6);
    expect(readNumber(" 26.5 ")).toBe(26.5);
    expect(readNumber("-3")).toBe(-3);
    expect(readNumber("−3")).toBe(-3);
    expect(readNumber(".5")).toBe(0.5);
    expect(readNumber("1,00,000".replace(/,/g, ""))).toBe(100000);
    expect(readNumber("1,000")).toBe(1000);
  });

  it("refuses anything that is not a single number", () => {
    for (const text of ["", "six", "6 7", "1/2", "2+3", "5.0.1", "1e400"]) expect(readNumber(text)).toBeNull();
  });
});

describe("marking", () => {
  it("marks numbers, with a tolerance when the key gives one", () => {
    const key = { kind: "number", value: 26.5 } as const;
    expect(checkAnswer(key, { kind: "number", text: "26.5" }).correct).toBe(true);
    expect(checkAnswer(key, { kind: "number", text: "26.50" }).correct).toBe(true);
    expect(checkAnswer(key, { kind: "number", text: "26" }).correct).toBe(false);
    expect(
      checkAnswer({ kind: "number", value: 1 / 3, tolerance: 0.005 }, { kind: "number", text: "0.333" }).correct,
    ).toBe(true);
  });

  it("marks formulas by value, whatever their form", () => {
    const key = { kind: "expression", expected: "\\frac{a+b+c}{3}" } as const;
    expect(checkAnswer(key, { kind: "expression", latex: "\\frac{a+b+c}{3}" }).correct).toBe(true);
    expect(checkAnswer(key, { kind: "expression", latex: "\\frac{1}{3}(c+b+a)" }).correct).toBe(true);
    expect(checkAnswer(key, { kind: "expression", latex: "a+b+c" }).correct).toBe(false);
  });

  it("marks a choice, and refuses one that is not offered", () => {
    const key = { kind: "choice", correct: 1, options: 4 } as const;
    expect(checkAnswer(key, { kind: "choice", selected: 1 }).correct).toBe(true);
    expect(checkAnswer(key, { kind: "choice", selected: 0 }).correct).toBe(false);
    expect(checkAnswer(key, { kind: "choice", selected: 7 }).message).toMatch(/Choose one/);
  });

  it("never gives the answer away", () => {
    const wrong = checkAnswer({ kind: "number", value: 6 }, { kind: "number", text: "5" });
    expect(wrong.message).not.toContain("6");
  });
});

describe("answers from the browser", () => {
  it("keeps only well-formed answers", () => {
    expect(parseAnswer({ kind: "number", text: "6" })).toEqual({ kind: "number", text: "6" });
    expect(parseAnswer({ kind: "choice", selected: 2 })).toEqual({ kind: "choice", selected: 2 });
    expect(parseAnswer({ kind: "choice", selected: "2" })).toBeNull();
    expect(parseAnswer({ kind: "number", text: "x".repeat(501) })).toBeNull();
    // A proof, for the grader: any text up to its limit.
    expect(parseAnswer({ kind: "written", text: "Because." })).toEqual({ kind: "written", text: "Because." });
    expect(parseAnswer({ kind: "written", text: "x".repeat(MAX_WRITTEN + 1) })).toBeNull();
    expect(parseAnswer({ kind: "written", text: 3 })).toBeNull();
    expect(parseAnswer({ kind: "essay", text: "because" })).toBeNull();
    expect(parseAnswer(null)).toBeNull();
  });
});

describe("an answer with nothing in it", () => {
  it("is not an answer, so it is never marked or recorded", () => {
    expect(blankAnswer({ kind: "number", text: "  " })).toBe("Write an answer first.");
    expect(blankAnswer({ kind: "word", text: "" })).toBe("Write an answer first.");
    expect(blankAnswer({ kind: "expression", latex: " " })).toBe("Write an answer first.");
    expect(blankAnswer({ kind: "output", text: "\n \n" })).toBe("Write what the code prints first.");
    expect(blankAnswer({ kind: "choice", selected: -1 })).toBe("Choose one of the answers first.");
    expect(blankAnswer({ kind: "written", text: "\n" })).toBe("Write an answer first.");
  });

  it("lets anything typed or chosen through to the marker, wrong or not", () => {
    expect(blankAnswer({ kind: "number", text: "0" })).toBeNull();
    expect(blankAnswer({ kind: "word", text: "x" })).toBeNull();
    expect(blankAnswer({ kind: "expression", latex: "x" })).toBeNull();
    expect(blankAnswer({ kind: "output", text: " 1" })).toBeNull();
    expect(blankAnswer({ kind: "choice", selected: 0 })).toBeNull();
    expect(blankAnswer({ kind: "truth-table", column: [] })).toBeNull();
  });
});
