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

/** The numbers the byte visual offers, each with the widths it fits. */
export const NUMBERS = [1, 258, 1000, 100000, 0x12345678, -1, -2] as const;

/** Whether a number fits in a width, as a signed or an unsigned integer. */
export const fits = (x: number, width: number) => x >= -(2 ** (8 * width - 1)) && x < 2 ** (8 * width);
