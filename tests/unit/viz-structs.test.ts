import { describe, expect, it } from "vitest";
import { declaration, layoutStruct, ORDERS, ordered, paddingOf, sizeOf, STRUCTS } from "@/lib/viz/structs";
import { cSession, GCC_TIMEOUT, hasGcc } from "./support/c";
import { runShell } from "./support/shell";

/**
 * The struct visual of the lesson on structs against gcc: each struct, in
 * each order the visual offers, is compiled with every warning an error, and
 * its offsetof for every field and its sizeof must be what the visual shows.
 */

describe.runIf(hasGcc)("the struct layout visual", () => {
  for (const spec of STRUCTS)
    for (const order of ORDERS) {
      it(`lays out "${spec.title}", ${order.toLowerCase()}, as gcc does`, { timeout: GCC_TIMEOUT }, () => {
        const fields = ordered(spec.fields, order);
        const layout = layoutStruct(fields);
        const code = [
          "#include <stddef.h>",
          "#include <stdio.h>",
          "",
          ...declaration(spec.tag, fields),
          "",
          "int main(void) {",
          ...fields.map((f) => `    printf("${f.name} %zu\\n", offsetof(struct ${spec.tag}, ${f.name}));`),
          `    printf("size %zu\\n", sizeof(struct ${spec.tag}));`,
          "    return 0;",
          "}",
        ].join("\n");
        const { stdout, stderr, status } = runShell(cSession(code));
        expect(stderr, code).toBe("");
        expect(status, code).toBe(0);
        expect(stdout).toBe(
          layout.fields.map((f) => `${f.field.name} ${f.offset}\n`).join("") + `size ${layout.size}\n`,
        );
      });
    }
});

describe("the struct layout visual's sums", () => {
  it("accounts for every byte, as fields or padding", () => {
    for (const spec of STRUCTS)
      for (const order of ORDERS) {
        const layout = layoutStruct(ordered(spec.fields, order));
        const fieldBytes = spec.fields.reduce((n, f) => n + sizeOf(f), 0);
        expect(fieldBytes + paddingOf(layout)).toBe(layout.size);
        expect(layout.size % layout.align).toBe(0);
      }
  });

  it("never leaves padding between fields laid out largest first", () => {
    for (const spec of STRUCTS)
      for (const f of layoutStruct(ordered(spec.fields, "Largest first")).fields) expect(f.padBefore).toBe(0);
  });

  it("offers structs that padding makes larger, and that reordering makes smaller", () => {
    for (const spec of STRUCTS) {
      const written = layoutStruct(spec.fields);
      expect(paddingOf(written), spec.title).toBeGreaterThan(0);
      expect(layoutStruct(ordered(spec.fields, "Largest first")).size, spec.title).toBeLessThan(written.size);
    }
  });
});
