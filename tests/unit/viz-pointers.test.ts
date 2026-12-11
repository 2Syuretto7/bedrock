import { describe, expect, it } from "vitest";
import { addressOf, changedBy, layout, PROGRAMS, SIZES } from "@/lib/viz/pointers";
import { cSession, GCC_TIMEOUT, hasGcc } from "./support/c";
import { runShell } from "./support/shell";

/**
 * The pointer visual of the lesson on C against gcc: each program is
 * compiled with every warning an error and the sanitisers on, and after
 * every line it prints each place declared so far, a pointer by the place
 * it points to, which must be what the visual shows. The sizes the visual
 * gives are checked with sizeof.
 */

describe.runIf(hasGcc)("the pointer visual", () => {
  for (const program of PROGRAMS) {
    it(`"${program.title}" holds, after each line, what gcc's run of it holds`, { timeout: GCC_TIMEOUT }, () => {
      const pointers = program.variables.filter((v) => v.type.endsWith("*"));
      const body = program.lines.flatMap((line, step) => {
        const state = program.states[step];
        const prints = Object.keys(state).map((place) => {
          const pointer = pointers.find((v) => v.name === place);
          if (!pointer) return `    printf("${place}=%d\\n", (int)${place});`;
          const places = layout(program)
            .filter((c) => !c.variable.type.endsWith("*") && c.place in state)
            .map((c) => `${place} == &${c.place} ? "${c.place}" : `);
          return `    printf("${place}=%s\\n", ${places.join("")}"?");`;
        });
        return [`    ${line}`, ...prints, '    printf("--\\n");'];
      });
      const code = ["#include <stdio.h>", "", "int main(void) {", ...body, "    return 0;", "}"].join("\n");
      const { stdout, stderr, status } = runShell(cSession(code));
      expect(stderr, code).toBe("");
      expect(status, code).toBe(0);
      const expected = program.states
        .map(
          (state) =>
            Object.entries(state)
              .map(([place, value]) => `${place}=${value}\n`)
              .join("") + "--\n",
        )
        .join("");
      expect(stdout).toBe(expected);
    });
  }

  it("gives each type the size sizeof gives it on 64-bit Linux", () => {
    const types = Object.keys(SIZES) as (keyof typeof SIZES)[];
    const code = [
      "#include <stdio.h>",
      "",
      "int main(void) {",
      ...types.map((t) => `    printf("%zu\\n", sizeof(${t}));`),
      "    return 0;",
      "}",
    ].join("\n");
    const { stdout } = runShell(cSession(code));
    expect(stdout).toBe(types.map((t) => `${SIZES[t]}\n`).join(""));
  });
});

describe("the pointer visual's memory", () => {
  it("lays each program's places out one after another, each at a multiple of its size", () => {
    for (const program of PROGRAMS) {
      const cells = layout(program);
      cells.forEach((c, i) => {
        expect(c.address % c.size, c.place).toBe(0);
        if (i > 0) expect(c.address, c.place).toBeGreaterThanOrEqual(cells[i - 1].address + cells[i - 1].size);
      });
    }
  });

  it("says what every line changed, and points only at places that exist", () => {
    for (const program of PROGRAMS) {
      expect(program.states).toHaveLength(program.lines.length);
      expect(program.notes).toHaveLength(program.lines.length);
      program.states.forEach((state, step) => {
        expect(changedBy(program, step).length, `${program.title}, line ${step + 1}`).toBeGreaterThan(0);
        for (const value of Object.values(state))
          if (typeof value === "string") expect(addressOf(program, value)).toBeGreaterThan(0);
      });
    }
  });

  it("gives C's first lesson programs with no pointers, and the lesson on pointers programs with them", () => {
    const values = PROGRAMS.filter((p) => p.kind === "values");
    const pointers = PROGRAMS.filter((p) => p.kind === "pointers");
    expect(values.length).toBeGreaterThanOrEqual(2);
    expect(pointers.length).toBeGreaterThanOrEqual(2);
    for (const program of values)
      expect(
        program.variables.some((v) => v.type.endsWith("*")),
        program.title,
      ).toBe(false);
    for (const program of pointers)
      expect(
        program.variables.some((v) => v.type.endsWith("*")),
        program.title,
      ).toBe(true);
    expect(new Set(PROGRAMS.map((p) => p.title)).size).toBe(PROGRAMS.length);
  });
});
