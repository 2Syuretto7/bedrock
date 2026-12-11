import { describe, expect, it } from "vitest";
import {
  encode,
  fits,
  formatOf,
  fromBytes,
  hexBytes,
  NUMBERS,
  packRecord,
  RECORDS,
  TEXTS,
  toBytes,
  uPlus,
  utf8Length,
} from "@/lib/viz/bytes";
import { hasPython, runPython } from "./support/python";

/**
 * The byte view of Bytes, text and byte order against Python: each text's
 * characters, code points and UTF-8 bytes, as str.encode gives them, and
 * each number's bytes in either order, as int.to_bytes and int.from_bytes
 * give them, with whether it fits in each width.
 */

const MORE_TEXTS = ["A", "ß", "€", "\u{1D538}", "naïve", "Москва", "a\u{10348}b"];
const WIDTHS = [1, 2, 4, 8];

describe.runIf(hasPython)("the byte view", () => {
  it("encodes each text as Python's str.encode does, a character at a time", () => {
    const texts = [...TEXTS, ...MORE_TEXTS];
    const results = runPython(
      texts.map((t) => ({
        code: `t = ${JSON.stringify(t)}\n`,
        value: `[[c, f"U+{ord(c):04X}", list(c.encode())] for c in t] + [len(t.encode())]`,
      })),
    );
    texts.forEach((t, i) => {
      expect(results[i].value, t).toEqual({
        ok: true,
        json: [...encode(t).map((c) => [c.char, uPlus(c.codePoint), c.bytes]), utf8Length(t)],
      });
    });
  });

  it("lays numbers out as int.to_bytes does, in either order, and reads them back", () => {
    const cases = [...NUMBERS, 0, 255, 256, -128, -129, 65535, 2 ** 31, -(2 ** 31)].flatMap((x) =>
      WIDTHS.flatMap((width) => (["little", "big"] as const).map((order) => ({ x, width, order }))),
    );
    const results = runPython(
      cases.map(({ x, width, order }) => ({
        code: "",
        value: `(lambda b: [True, b.hex(" "), int.from_bytes(b, "${order}", signed=${x < 0 ? "True" : "False"})])((${x}).to_bytes(${width}, "${order}", signed=${x < 0 ? "True" : "False"})) if ${x < 0 ? `-(2 ** (8 * ${width} - 1)) <= ${x}` : `${x} < 2 ** (8 * ${width})`} else [False]`,
      })),
    );
    cases.forEach(({ x, width, order }, i) => {
      const label = `${x} in ${width} bytes, ${order}`;
      if (!fits(x, width)) {
        expect(results[i].value, label).toEqual({ ok: true, json: [false] });
        return;
      }
      const bytes = toBytes(x, width, order);
      expect(results[i].value, label).toEqual({
        ok: true,
        json: [true, hexBytes(bytes), fromBytes(bytes, order, x < 0)],
      });
    });
  });
});

describe.runIf(hasPython)("the struct visual", () => {
  it("packs every record, in either order and with every value its slider offers, as struct.pack does", () => {
    const cases = RECORDS.flatMap((spec) =>
      (["little", "big"] as const).flatMap((order) =>
        spec.choices.map((choice) => {
          const values = spec.values.map((v, i) => (i === spec.vary ? choice : v));
          return { spec, order, values };
        }),
      ),
    );
    const results = runPython(
      cases.map(({ spec, order, values }) => ({
        code: "import struct\n",
        value: `[struct.pack(${JSON.stringify(formatOf(spec, order))}, ${values
          .map((v) => (typeof v === "string" ? `b${JSON.stringify(v)}` : String(v)))
          .join(", ")}).hex(" "), struct.calcsize(${JSON.stringify(formatOf(spec, order))})]`,
      })),
    );
    cases.forEach(({ spec, order, values }, i) => {
      const fields = packRecord(spec, values, order);
      const bytes = fields.flatMap((f) => f.bytes);
      expect(results[i].value, `${spec.title}, ${order}, ${values.join(" ")}`).toEqual({
        ok: true,
        json: [hexBytes(bytes), bytes.length],
      });
      fields.forEach((f, k) => {
        if (k > 0) expect(f.offset).toBe(fields[k - 1].offset + fields[k - 1].bytes.length);
      });
    });
  });
});
