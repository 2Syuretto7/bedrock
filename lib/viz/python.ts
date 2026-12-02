/**
 * Small pieces of Python's behaviour, worked out in the browser for the
 * lessons' interactive visuals, so a visual shows exactly what Python would
 * print without waiting for Python to load. Each is checked against real
 * Python in tests/unit/viz.test.ts. Pure, and safe to send to the browser.
 */

/** How Python writes a float: the shortest digits that read back as the same number. */
export function floatRepr(x: number): string {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
  if (x === 0) return Object.is(x, -0) ? "-0.0" : "0.0";
  const sign = x < 0 ? "-" : "";
  // toExponential() with no argument gives the shortest digits that round-trip, as Python's repr does.
  const [mantissa, exp] = Math.abs(x).toExponential().split("e");
  const digits = mantissa.replace(".", "");
  const e = Number(exp);
  if (e < -4 || e >= 16) {
    const body = digits.length > 1 ? `${digits[0]}.${digits.slice(1)}` : digits;
    return `${sign}${body}e${e < 0 ? "-" : "+"}${String(Math.abs(e)).padStart(2, "0")}`;
  }
  if (e < 0) return `${sign}0.${"0".repeat(-e - 1)}${digits}`;
  const whole = digits.slice(0, e + 1).padEnd(e + 1, "0");
  const fraction = digits.slice(e + 1);
  return `${sign}${whole}.${fraction || "0"}`;
}

/** A Python number: an int, or a float. */
export type PyNumber = { kind: "int"; value: number } | { kind: "float"; value: number };

export const int = (value: number): PyNumber => ({ kind: "int", value });
export const float = (value: number): PyNumber => ({ kind: "float", value });

/** How Python prints a number. */
export const show = (n: PyNumber) => (n.kind === "int" ? String(n.value) : floatRepr(n.value));

/** Floor division and remainder as Python does them: the remainder takes the divisor's sign. */
export const floorDiv = (a: number, b: number) => Math.floor(a / b);
export const mod = (a: number, b: number) => a - b * Math.floor(a / b);

export type Operator = "+" | "-" | "*" | "/" | "//" | "%" | "**";

/** a op b on two ints, as Python works it out, or the error it stops with, in the words of the Python Bedrock runs (3.14). */
export function arithmetic(
  a: number,
  op: Operator,
  b: number,
): { ok: true; result: PyNumber } | { ok: false; error: string } {
  switch (op) {
    case "+":
      return { ok: true, result: int(a + b) };
    case "-":
      return { ok: true, result: int(a - b) };
    case "*":
      return { ok: true, result: int(a * b) };
    case "/":
      return b === 0 ? { ok: false, error: "ZeroDivisionError: division by zero" } : { ok: true, result: float(a / b) };
    case "//":
      return b === 0
        ? { ok: false, error: "ZeroDivisionError: division by zero" }
        : { ok: true, result: int(floorDiv(a, b)) };
    case "%":
      return b === 0
        ? { ok: false, error: "ZeroDivisionError: division by zero" }
        : { ok: true, result: int(mod(a, b)) };
    case "**":
      if (b >= 0) return { ok: true, result: int(a ** b) };
      // Python works out a ** -n as a float; 1 / a ** n rounds once, as Python's pow does, where JavaScript's ** can be a bit out.
      return a === 0
        ? { ok: false, error: "ZeroDivisionError: zero to a negative power" }
        : { ok: true, result: float(1 / a ** -b) };
  }
}

/** How Python writes a string: in single quotes, unless it holds one and no double quote. */
export function strRepr(s: string): string {
  const quote = s.includes("'") && !s.includes('"') ? '"' : "'";
  const body = s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/\t/g, "\\t")
    .replace(/\r/g, "\\r")
    .replace(new RegExp(quote, "g"), `\\${quote}`);
  return `${quote}${body}${quote}`;
}

const cased = (c: string) => c.toLowerCase() !== c.toUpperCase();

/** str.title(): a letter after a letter is made small, any other letter a capital. */
export function title(s: string): string {
  let out = "";
  let previous = false;
  for (const c of s) {
    out += previous ? c.toLowerCase() : c.toUpperCase();
    previous = cased(c);
  }
  return out;
}

/** str.split() with no argument: the words between runs of whitespace. */
export const splitWords = (s: string) => s.split(/\s+/).filter(Boolean);

/** A list of strings as Python prints it. */
export const listRepr = (items: string[]) => `[${items.map(strRepr).join(", ")}]`;

/**
 * The exact value a float holds, in decimal, as format(Decimal(x), "f") writes it.
 * Every float is a whole number times a power of two, so its decimal
 * expansion always ends.
 */
export function exactDecimal(x: number): string {
  if (!Number.isFinite(x)) return floatRepr(x);
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  const bits = view.getBigUint64(0);
  // BigInt() rather than literals such as 1n, which the build target does not allow.
  const [zero, one] = [BigInt(0), BigInt(1)];
  const negative = bits >> BigInt(63) === one;
  const exponentBits = Number((bits >> BigInt(52)) & BigInt(0x7ff));
  const fraction = bits & ((one << BigInt(52)) - one);
  // value = mantissa × 2^exponent
  const mantissa = exponentBits === 0 ? fraction : fraction | (one << BigInt(52));
  const exponent = (exponentBits === 0 ? 1 : exponentBits) - 1075;
  const sign = negative ? "-" : "";
  if (mantissa === zero) return `${sign}0`;
  if (exponent >= 0) return `${sign}${mantissa << BigInt(exponent)}`;
  // mantissa / 2^k = mantissa × 5^k / 10^k
  const k = -exponent;
  const digits = (mantissa * BigInt(5) ** BigInt(k)).toString().padStart(k + 1, "0");
  const whole = digits.slice(0, digits.length - k);
  const decimals = digits.slice(digits.length - k).replace(/0+$/, "");
  return `${sign}${whole}${decimals ? `.${decimals}` : ""}`;
}

/**
 * n ÷ d by long division: the whole part, the digits after the point that
 * do not repeat, and the ones that repeat for ever (empty if it stops), with
 * the remainder before each digit, which is how the repeat is found.
 */
export function longDivision(
  n: number,
  d: number,
): {
  whole: number;
  fixed: string;
  repeating: string;
  steps: Array<{ remainder: number; digit: number }>;
} {
  const whole = Math.floor(n / d);
  let remainder = n % d;
  const seen = new Map<number, number>();
  const steps: Array<{ remainder: number; digit: number }> = [];
  while (remainder !== 0 && !seen.has(remainder)) {
    seen.set(remainder, steps.length);
    const digit = Math.floor((remainder * 10) / d);
    steps.push({ remainder, digit });
    remainder = (remainder * 10) % d;
  }
  const digits = steps.map((s) => s.digit).join("");
  if (remainder === 0) return { whole, fixed: digits, repeating: "", steps };
  const start = seen.get(remainder)!;
  return { whole, fixed: digits.slice(0, start), repeating: digits.slice(start), steps };
}

/** The greatest common divisor, by Euclid's algorithm. */
export function gcd(a: number, b: number): number {
  let [x, y] = [Math.abs(a), Math.abs(b)];
  while (y) [x, y] = [y, x % y];
  return x;
}

/** Any value the visuals handle: a number, a string, a bool or None. */
export type PyValue = PyNumber | { kind: "str"; value: string } | { kind: "bool"; value: boolean } | { kind: "none" };

export const str = (value: string): PyValue => ({ kind: "str", value });
export const bool = (value: boolean): PyValue => ({ kind: "bool", value });
export const NONE: PyValue = { kind: "none" };

/** repr(v): how Python shows a value at the prompt or in a list. */
export function repr(v: PyValue): string {
  switch (v.kind) {
    case "int":
    case "float":
      return show(v);
    case "str":
      return strRepr(v.value);
    case "bool":
      return v.value ? "True" : "False";
    case "none":
      return "None";
  }
}

/** str(v): what print shows. */
export const toText = (v: PyValue) => (v.kind === "str" ? v.value : repr(v));

/** The name type(v) gives. */
export const typeName = (v: PyValue) => (v.kind === "none" ? "NoneType" : v.kind);

/** bool(v): zero and empty are false, and so is None; everything else is true. */
export function truthy(v: PyValue): boolean {
  switch (v.kind) {
    case "int":
    case "float":
      return v.value !== 0;
    case "str":
      return v.value !== "";
    case "bool":
      return v.value;
    case "none":
      return false;
  }
}

export type Outcome = { ok: true; value: PyValue } | { ok: false; error: string };

/** int(v), float(v) or str(v), as Python works them out, or the error. */
export function convert(v: PyValue, to: "int" | "float" | "str"): Outcome {
  if (to === "str") return { ok: true, value: str(toText(v)) };
  if (v.kind === "str") {
    const text = v.value.trim();
    if (to === "int") {
      return /^[+-]?\d+$/.test(text)
        ? { ok: true, value: int(Number(text)) }
        : { ok: false, error: `ValueError: invalid literal for int() with base 10: ${strRepr(v.value)}` };
    }
    return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(text)
      ? { ok: true, value: float(Number(text)) }
      : { ok: false, error: `ValueError: could not convert string to float: ${strRepr(v.value)}` };
  }
  if (v.kind === "none") {
    return {
      ok: false,
      error:
        to === "int"
          ? "TypeError: int() argument must be a string, a bytes-like object or a real number, not 'NoneType'"
          : "TypeError: float() argument must be a string or a real number, not 'NoneType'",
    };
  }
  const n = v.kind === "bool" ? Number(v.value) : v.value;
  return { ok: true, value: to === "int" ? int(Math.trunc(n) || 0) : float(n) };
}

/** a + b or a * b on ints, floats and strings, as Python works them out, or the error. */
export function combine(a: PyValue, op: "+" | "*", b: PyValue): Outcome {
  const number = (v: PyValue) => v.kind === "int" || v.kind === "float";
  if (number(a) && number(b)) {
    const x = (a as PyNumber).value;
    const y = (b as PyNumber).value;
    const value = op === "+" ? x + y : x * y;
    return { ok: true, value: a.kind === "int" && b.kind === "int" ? int(value) : float(value) };
  }
  if (op === "+") {
    if (a.kind === "str" && b.kind === "str") return { ok: true, value: str(a.value + b.value) };
    if (a.kind === "str")
      return { ok: false, error: `TypeError: can only concatenate str (not "${typeName(b)}") to str` };
    return {
      ok: false,
      error: `TypeError: unsupported operand type(s) for +: '${typeName(a)}' and '${typeName(b)}'`,
    };
  }
  const [text, times] = a.kind === "str" ? [a, b] : [b, a];
  if (text.kind === "str" && times.kind === "int")
    return { ok: true, value: str(text.value.repeat(Math.max(0, times.value))) };
  const other = text.kind === "str" ? times : text;
  return { ok: false, error: `TypeError: can't multiply sequence by non-int of type '${typeName(other)}'` };
}

/** s[i], or the error Python stops with. */
export function index(s: string, i: number): Outcome {
  const at = i < 0 ? i + s.length : i;
  return at >= 0 && at < s.length
    ? { ok: true, value: str(s[at]) }
    : { ok: false, error: "IndexError: string index out of range" };
}

/**
 * The indexes s[start:stop:step] takes, in order, as Python's slice works
 * them out: a missing start or stop runs to the end the step walks from or
 * towards, and anything past either end is held at it.
 */
export function sliceIndexes(length: number, start: number | null, stop: number | null, step: number): number[] {
  if (step === 0) throw new Error("ValueError: slice step cannot be zero");
  const [lower, upper] = step < 0 ? [-1, length - 1] : [0, length];
  const clamp = (n: number | null, missing: number) => {
    if (n === null) return missing;
    const at = n < 0 ? n + length : n;
    return Math.min(Math.max(at, lower), upper);
  };
  const from = clamp(start, step < 0 ? upper : lower);
  const to = clamp(stop, step < 0 ? lower : upper);
  const out: number[] = [];
  for (let i = from; step > 0 ? i < to : i > to; i += step) out.push(i);
  return out;
}

/** round(x) to a whole number: a half goes to the even neighbour. */
export function roundHalfEven(x: number): number {
  const down = Math.floor(x);
  const past = x - down;
  if (past !== 0.5) return Math.round(x) + 0;
  return (down % 2 === 0 ? down : down + 1) + 0;
}

/** The string methods the lesson on methods uses, as Python works them. */
export const METHODS = {
  strip: (s: string) => str(s.replace(/^\s+|\s+$/g, "")),
  lower: (s: string) => str(s.toLowerCase()),
  upper: (s: string) => str(s.toUpperCase()),
  title: (s: string) => str(title(s)),
  replace: (s: string, old: string, value: string) => str(s.split(old).join(value)),
  count: (s: string, piece: string) => int(s.split(piece).length - 1),
  find: (s: string, piece: string) => int(s.indexOf(piece)),
  startswith: (s: string, piece: string) => bool(s.startsWith(piece)),
  endswith: (s: string, piece: string) => bool(s.endsWith(piece)),
  isdigit: (s: string) => bool(s.length > 0 && /^\d+$/.test(s)),
} as const;
