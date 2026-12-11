/**
 * Bits and fixed-width integers, as the visuals and generators of Computer
 * systems work them out: the bitwise operators on n-bit patterns, a pattern
 * read as unsigned or as two's complement, and arithmetic that wraps round
 * modulo 2ⁿ. Held against real Python, masked to n bits, in
 * tests/unit/viz-bits.test.ts.
 */

/** The widths the lessons use, in bits. */
export type Width = 4 | 8 | 16 | 32 | 64;

/** The n-bit pattern of x: x modulo 2ⁿ, from 0 to 2ⁿ − 1, as Python's x & (2**n - 1) gives it. */
export function pattern(x: number, n: number): number {
  if (n > 52) throw new Error("Widths past 52 bits do not fit a JavaScript number exactly");
  const m = 2 ** n;
  return ((x % m) + m) % m;
}

/** An n-bit pattern read as two's complement: the top bit is worth −2ⁿ⁻¹. */
export function signed(u: number, n: number): number {
  const p = pattern(u, n);
  return p >= 2 ** (n - 1) ? p - 2 ** n : p;
}

/** The pattern as n binary digits, most significant first, such as 11110110. */
export const bitsOf = (x: number, n: number) => pattern(x, n).toString(2).padStart(n, "0");

/** The same in groups of four, as the lessons write a byte: 1111 0110. */
export const spaced = (bits: string) => bits.replace(/(.{4})(?=.)/g, "$1 ");

/** The least and greatest values n bits hold, unsigned or signed, for n up to 52. */
export function range(n: number, isSigned: boolean): [number, number] {
  return isSigned ? [-(2 ** (n - 1)), 2 ** (n - 1) - 1] : [0, 2 ** n - 1];
}

export type Op = "a & b" | "a | b" | "a ^ b" | "~a" | "a << 1" | "a >> 1" | "a + b" | "-a";

/** The operations the bit lab offers, in the order it shows them. */
export const OPS: readonly Op[] = ["a & b", "a | b", "a ^ b", "~a", "a << 1", "a >> 1", "a + b", "-a"];

/** What each operation does to the bits, in words. */
export const OP_WORDS: Record<Op, string> = {
  "a & b": "1 where both bits are 1",
  "a | b": "1 where either bit is 1",
  "a ^ b": "1 where exactly one bit is 1",
  "~a": "every bit of a flipped",
  "a << 1": "every bit moved one place left, a 0 coming in on the right and the top bit falling off",
  "a >> 1": "every bit moved one place right, the lowest bit falling off and a 0 coming in on the left",
  "a + b": "the patterns added with carries, any carry out of the top bit lost",
  "-a": "every bit of a flipped, then 1 added",
};

export type Outcome = {
  /** The n-bit result. */
  bits: number;
  /** The true result, had there been bits enough: for + and − on unsigned and signed readings. */
  unsignedTrue: number;
  signedTrue: number;
  /** Whether the true result fits in n bits, read each way. */
  unsignedFits: boolean;
  signedFits: boolean;
};

/** An operation on two n-bit patterns a and b, as n-bit hardware does it. */
export function apply(op: Op, a: number, b: number, n: number): Outcome {
  const ua = pattern(a, n);
  const ub = pattern(b, n);
  const sa = signed(ua, n);
  const sb = signed(ub, n);
  let unsignedTrue: number;
  let signedTrue: number;
  switch (op) {
    case "a & b":
      unsignedTrue = ua & ub;
      signedTrue = signed(unsignedTrue, n);
      break;
    case "a | b":
      unsignedTrue = ua | ub;
      signedTrue = signed(unsignedTrue, n);
      break;
    case "a ^ b":
      unsignedTrue = ua ^ ub;
      signedTrue = signed(unsignedTrue, n);
      break;
    case "~a":
      unsignedTrue = 2 ** n - 1 - ua;
      signedTrue = -sa - 1;
      break;
    case "a << 1":
      unsignedTrue = ua * 2;
      signedTrue = sa * 2;
      break;
    case "a >> 1":
      // A logical shift: a 0 comes in at the top, as for an unsigned number.
      unsignedTrue = Math.floor(ua / 2);
      signedTrue = signed(unsignedTrue, n);
      break;
    case "a + b":
      unsignedTrue = ua + ub;
      signedTrue = sa + sb;
      break;
    case "-a":
      // 0 - x, not -x, so that negating 0 gives 0 and never JavaScript's −0.
      unsignedTrue = 0 - ua;
      signedTrue = 0 - sa;
      break;
  }
  const [smin, smax] = range(n, true);
  return {
    bits: pattern(unsignedTrue, n),
    unsignedTrue,
    signedTrue,
    unsignedFits: unsignedTrue >= 0 && unsignedTrue < 2 ** n,
    signedFits: signedTrue >= smin && signedTrue <= smax,
  };
}

/** How many bits of x are 1. */
export function popcount(x: number): number {
  let count = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) count += v % 2;
  return count;
}
