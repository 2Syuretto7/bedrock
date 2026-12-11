/**
 * Bytes, as the visuals and generators of the lesson on bytes work them out:
 * text encoded as UTF-8, a character at a time, and an integer laid out as
 * bytes in either order. Held against Python's str.encode and int.to_bytes
 * in tests/unit/viz-bytes.test.ts.
 */

/** The UTF-8 bytes of one code point, as Python's chr(cp).encode() gives them. */
export function utf8Of(cp: number): number[] {
  if (cp < 0x80) return [cp];
  if (cp < 0x800) return [0xc0 | (cp >> 6), 0x80 | (cp & 0x3f)];
  if (cp < 0x10000) return [0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
  return [0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
}

export type Encoded = { char: string; codePoint: number; bytes: number[] };

/** A text's characters, each with its code point and its UTF-8 bytes. */
export function encode(text: string): Encoded[] {
  return [...text].map((char) => {
    const codePoint = char.codePointAt(0)!;
    return { char, codePoint, bytes: utf8Of(codePoint) };
  });
}

/** How many bytes UTF-8 uses for a text. */
export const utf8Length = (text: string) => encode(text).reduce((n, c) => n + c.bytes.length, 0);

/** A code point as Unicode writes it: U+20B9. */
export const uPlus = (cp: number) => "U+" + cp.toString(16).toUpperCase().padStart(4, "0");

/** A byte as two lower-case hex digits, as bytes.hex() writes it. */
export const hex2 = (b: number) => b.toString(16).padStart(2, "0");

/** Bytes as bytes.hex(" ") writes them: 07 00 a0. */
export const hexBytes = (bytes: readonly number[]) => bytes.map(hex2).join(" ");

export type Order = "little" | "big";

/** An integer as `width` bytes in the given order, two's complement when negative, as int.to_bytes(width, order, signed=True). */
export function toBytes(x: number, width: number, order: Order): number[] {
  if (!fits(x, width)) throw new Error(`${x} does not fit in ${width} bytes`);
  // A byte at a time from the lowest, flooring as Python's floor division does, so a negative number fills with ff and nothing is lost.
  let rest = x;
  const little: number[] = [];
  for (let i = 0; i < width; i++) {
    little.push(((rest % 256) + 256) % 256);
    rest = Math.floor(rest / 256);
  }
  return order === "little" ? little : little.reverse();
}

/** Bytes read back as an integer, as int.from_bytes(data, order, signed=...), exact while the answer is a safe integer. */
export function fromBytes(bytes: readonly number[], order: Order, signed = false): number {
  const big = order === "big" ? bytes : [...bytes].reverse();
  // A negative number is read through its complement, so that eight bytes of ff give −1 exactly.
  if (signed && big.length > 0 && big[0] >= 0x80) return -big.reduce((n, b) => n * 256 + (255 - b), 0) - 1;
  return big.reduce((n, b) => n * 256 + b, 0);
}

/** The sizes of struct's format codes with a byte order given, so with no padding. */
export const STRUCT_SIZES: Record<string, number> = {
  b: 1,
  B: 1,
  h: 2,
  H: 2,
  i: 4,
  I: 4,
  q: 8,
  Q: 8,
  f: 4,
  d: 8,
};

/** The texts the byte visual offers. */
export const TEXTS = ["Hi!", "café", "₹100", "Ελλάδα", "नमस्ते", "日本語"] as const;

/** Numbers whose bytes the tests lay out in every order and width. */
export const NUMBERS = [1, 258, 1000, 100000, 0x12345678, -1, -2] as const;

/** Whether a number fits in a width, as a signed or an unsigned integer. */
export const fits = (x: number, width: number) => x >= -(2 ** (8 * width - 1)) && x < 2 ** (8 * width);

/** A field of a binary record, by its struct format code. */
export type RecordField = { name: string; code: "4s" | "B" | "b" | "H" | "h" | "I" | "i" };

/** A record the struct visual offers: its fields, their values, and one field to vary through a few values. */
export type RecordSpec = {
  title: string;
  fields: RecordField[];
  values: (number | string)[];
  /** Which field the slider changes, and the values it moves through. */
  vary: number;
  choices: number[];
};

const WIDTH: Record<RecordField["code"], number> = { "4s": 4, B: 1, b: 1, H: 2, h: 2, I: 4, i: 4 };

export const RECORDS: RecordSpec[] = [
  {
    title: "A model file's header",
    fields: [
      { name: "magic", code: "4s" },
      { name: "version", code: "H" },
      { name: "count", code: "I" },
    ],
    values: ["BRCK", 2, 1000],
    vary: 2,
    choices: [1, 255, 256, 1000, 65536, 100000, 16777216],
  },
  {
    title: "A point",
    fields: [
      { name: "x", code: "h" },
      { name: "y", code: "h" },
    ],
    values: [-3, 300],
    vary: 1,
    choices: [-300, -2, -1, 0, 1, 255, 256, 300],
  },
  {
    title: "A sensor reading",
    fields: [
      { name: "sensor", code: "B" },
      { name: "celsius", code: "h" },
      { name: "seconds", code: "I" },
    ],
    values: [7, -15, 1700000000],
    vary: 1,
    choices: [-300, -15, -1, 0, 25, 255, 1000],
  },
];

/** A record's format for struct, its byte order first: "<4sHI". */
export const formatOf = (spec: RecordSpec, order: Order) =>
  (order === "little" ? "<" : ">") + spec.fields.map((f) => f.code).join("");

/** Each field's bytes and where they start, as struct.pack lays them out with an order given, so with no padding. */
export function packRecord(
  spec: RecordSpec,
  values: readonly (number | string)[],
  order: Order,
): { field: RecordField; offset: number; bytes: number[] }[] {
  let offset = 0;
  return spec.fields.map((field, i) => {
    const value = values[i];
    const bytes =
      field.code === "4s"
        ? [...String(value)].map((c) => c.charCodeAt(0))
        : toBytes(Number(value), WIDTH[field.code], order);
    const at = offset;
    offset += WIDTH[field.code];
    return { field, offset: at, bytes };
  });
}
