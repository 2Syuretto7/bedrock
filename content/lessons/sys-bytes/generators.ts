import "server-only";
import { mistakes } from "@/content/algebra";
import { number, program, quick, retry, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { encode, fromBytes, hex2, hexBytes, type Order, toBytes, uPlus, utf8Of } from "@/lib/viz/bytes";

const minus = (x: number) => String(x).replace("-", "−");
const other = (order: Order): Order => (order === "little" ? "big" : "little");
const hexDigits = (x: number, width: number) =>
  x
    .toString(16)
    .toUpperCase()
    .padStart(2 * width, "0");

/** Words with characters past ASCII, each with a note giving the code points a learner needs. */
const WORDS: { text: string; note: string }[] = [
  { text: "café", note: "é is U+00E9" },
  { text: "naïve", note: "ï is U+00EF" },
  { text: "über", note: "ü is U+00FC" },
  { text: "Zürich", note: "ü is U+00FC" },
  { text: "São Paulo", note: "ã is U+00E3" },
  { text: "Straße", note: "ß is U+00DF" },
  { text: "résumé", note: "each é is U+00E9" },
  { text: "Zoë", note: "ë is U+00EB" },
  { text: "Ñandú", note: "Ñ is U+00D1 and ú is U+00FA" },
  { text: "façade", note: "ç is U+00E7" },
  { text: "Kraków", note: "ó is U+00F3" },
  { text: "Dvořák", note: "ř is U+0159 and á is U+00E1" },
  { text: "Ångström", note: "Å is U+00C5 and ö is U+00F6" },
  { text: "piñata", note: "ñ is U+00F1" },
  { text: "jalapeño", note: "ñ is U+00F1" },
  { text: "₹100", note: "₹ is U+20B9" },
  { text: "₹2500", note: "₹ is U+20B9" },
  { text: "€99", note: "€ is U+20AC" },
  { text: "3½", note: "½ is U+00BD" },
  { text: "20°C", note: "° is U+00B0" },
  { text: "π≈3.14", note: "π is U+03C0 and ≈ is U+2248" },
  { text: "Москва", note: "each letter is between U+0400 and U+04FF" },
  { text: "Ελλάδα", note: "each letter is between U+0370 and U+03FF" },
  { text: "日本語", note: "each character is between U+4E00 and U+9FFF" },
  { text: "東京", note: "each character is between U+4E00 and U+9FFF" },
  { text: "नमस्ते", note: "each of its 6 code points is between U+0900 and U+097F" },
  { text: "भारत", note: "each of its 4 code points is between U+0900 and U+097F" },
  { text: "Łódź", note: "Ł is U+0141, ó is U+00F3 and ź is U+017A" },
];

/** Characters of two and three bytes, for working out UTF-8 by hand. */
const LETTERS = [
  "é",
  "ñ",
  "ü",
  "ß",
  "ø",
  "ç",
  "å",
  "ö",
  "á",
  "ó",
  "í",
  "ú",
  "è",
  "à",
  "ê",
  "ô",
  "α",
  "β",
  "γ",
  "δ",
  "π",
  "λ",
  "ω",
  "Ж",
  "д",
  "я",
  "ł",
  "ř",
  "š",
  "ž",
  "ğ",
  "₹",
  "€",
  "∞",
  "≤",
  "≥",
  "√",
  "∑",
  "日",
  "本",
];

/** Code points for a text of mixed widths, shown only as its bytes. */
const POOL = [
  0x61, 0x62, 0x6b, 0x7a, 0x31, 0x39, 0x20, 0xe9, 0xf1, 0xdf, 0x3c0, 0x416, 0x20b9, 0x20ac, 0x65e5, 0x672c, 0x1d538,
  0x10348,
];

/** The code points UTF-8 gives one, two, three and four bytes, and the ones a question picks from: printable, and never a surrogate. */
const RANGES: { low: number; high: number; from: number; to: number }[] = [
  { low: 0, high: 0x7f, from: 0x21, to: 0x7e },
  { low: 0x80, high: 0x7ff, from: 0xa1, to: 0x7ff },
  { low: 0x800, high: 0xffff, from: 0x800, to: 0xd7ff },
  { low: 0x10000, high: 0x10ffff, from: 0x10000, to: 0x10ffff },
];

/** A list of (x, y) tuples as Python writes it. */
const tuples = (points: readonly (readonly [number, number])[]) =>
  `[${points.map(([x, y]) => `(${x}, ${y})`).join(", ")}]`;

/** What struct's format codes are, for explanations. */
const CODE_WORDS: Record<string, string> = {
  b: "a signed byte",
  B: "an unsigned byte",
  h: "a 2-byte signed integer",
  H: "a 2-byte unsigned integer",
  i: "a 4-byte signed integer",
  I: "a 4-byte unsigned integer",
  q: "an 8-byte signed integer",
  Q: "an 8-byte unsigned integer",
  f: "a 4-byte float",
  d: "an 8-byte float",
};
const SIZE: Record<string, number> = { b: 1, B: 1, h: 2, H: 2, i: 4, I: 4, q: 8, Q: 8, f: 4, d: 8 };

/** A format's size with the machine's own layout, each field starting at a multiple of its size, as struct.calcsize gives it with no order. */
function nativeSize(codes: string[]): number {
  let at = 0;
  for (const c of codes) at = Math.ceil(at / SIZE[c]) * SIZE[c] + SIZE[c];
  return at;
}

const templates: Generator[] = [
  // Bytes and UTF-8.
  quick({
    id: "sys.bytes.utf8-len",
    concept: "sys.bytes",
    slot: "by-utf8",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const { text, note } = rng.pick(WORDS);
        const chars = encode(text);
        const bytes = chars.reduce((n, c) => n + c.bytes.length, 0);
        const extra = rng.int(0, 2) === 0;
        const value = extra ? bytes - chars.length : bytes;
        const prompt = extra
          ? `In "${text}", ${note}. How many more bytes than characters does it take in UTF-8, \`len("${text}".encode()) - len("${text}")\`?`
          : `In "${text}", ${note}. What is \`len("${text}".encode())\`?`;
        const wrong = mistakes(
          String(value),
          (extra
            ? [bytes, value + 1, value - 1, chars.length]
            : [chars.length, 2 * chars.length, bytes + 1, bytes - 1]
          ).map(String),
        );
        if (wrong.length < 3) return null;
        const widths = chars
          .filter((c) => c.bytes.length > 1)
          .map((c) => `${c.char} takes ${c.bytes.length}`)
          .filter((s, i, all) => all.indexOf(s) === i);
        const item = number(prompt, value, {
          check: extra ? `len("${text}".encode()) - len("${text}")` : `len("${text}".encode())`,
          explanation: `The text has ${chars.length} characters. ASCII ones take a byte each, and ${widths.join(", ")}, from the ranges of the UTF-8 table, so the bytes number ${bytes}${extra ? `, which is ${value} more than the characters` : ""}.`,
          hints: [
            "ASCII characters, below U+0080, take one byte each.",
            "Below U+0800 takes two bytes, and up to U+FFFF three.",
          ],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.bytes.code-point",
    concept: "sys.bytes",
    slot: "by-utf8",
    seconds: 40,
    make(rng) {
      const k = rng.int(1, 4);
      const { low, high, from, to } = RANGES[k - 1];
      const cp = rng.int(from, to);
      const item = number(`How many bytes does UTF-8 use for the code point ${uPlus(cp)}?`, k, {
        check: `len(chr(0x${cp.toString(16)}).encode())`,
        explanation: `${uPlus(cp)} lies between ${uPlus(low)} and ${uPlus(high)}, so it takes ${k} ${k === 1 ? "byte" : "bytes"}.`,
        hints: [
          "One byte reaches U+007F, two reach U+07FF, three reach U+FFFF.",
          "Compare the hex digits of the code point with those limits.",
        ],
      });
      return { ...item, wrong: [1, 2, 3, 4].filter((n) => n !== k).map(String) };
    },
  }),
  quick({
    id: "sys.bytes.hex-index",
    concept: "sys.bytes",
    slot: "by-bytes",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const data = [0, 1, 2, 3].map(() => rng.int(0x10, 0xfe));
        const i = rng.int(0, 3);
        const value = data[i];
        const text = hexBytes(data);
        const digits = hex2(value);
        const asDecimal = /^\d\d$/.test(digits) ? Number(digits) : null;
        const swapped = parseInt(digits[1] + digits[0], 16);
        const wrong = mistakes(
          String(value),
          [data[i + 1], data[i - 1], asDecimal, swapped, value + 1]
            .filter((x): x is number => x !== undefined && x !== null)
            .map(String),
        );
        if (wrong.length < 3 || new Set(data).size < 4) return null;
        const item = number(`What is \`bytes.fromhex("${text}")[${i}]\`?`, value, {
          check: `bytes.fromhex("${text}")[${i}]`,
          explanation: `The four bytes are ${text}, and index ${i} is byte number ${i + 1} of them, ${digits}. Indexing bytes gives an integer: 0x${digits} is ${parseInt(digits[0], 16)} × 16 + ${parseInt(digits[1], 16)} = ${value}.`,
          hints: ["Indexing starts at 0.", "The first hex digit of a byte is worth 16 times its value."],
        });
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.bytes.chars",
    concept: "sys.bytes",
    slot: "by-utf8",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const length = rng.int(3, 6);
        const cps = Array.from({ length }, () => rng.pick(POOL));
        const wide = cps.filter((cp) => cp >= 0x80).length;
        if (wide < 2) return null;
        const bytes = cps.flatMap(utf8Of);
        const text = hexBytes(bytes);
        const starts = cps.map((cp) => hex2(utf8Of(cp)[0]));
        return number(`A text's UTF-8 bytes are \`${text}\`. How many characters does it hold?`, length, {
          check: `len(bytes.fromhex("${text.replace(/ /g, "")}").decode())`,
          explanation: `A character starts at each byte that does not begin with the bits 10, which is each byte below 0x80 or from 0xc0 up: ${starts.join(", ")}. The bytes from 0x80 to 0xbf continue a character. That makes ${length} characters in ${bytes.length} bytes.`,
          hints: [
            "Bytes from 0x80 to 0xbf start 10, so they continue a character rather than starting one.",
            "Count the bytes that start a character.",
          ],
        });
      });
    },
  }),
  short({
    id: "sys.bytes.by-hand",
    concept: "sys.bytes",
    slot: "by-utf8",
    seconds: 120,
    make(rng) {
      const char = rng.pick(LETTERS);
      const cp = char.codePointAt(0)!;
      const bytes = utf8Of(cp);
      const hex = hexBytes(bytes);
      const bits = cp.toString(2).padStart(bytes.length === 2 ? 11 : 16, "0");
      const split =
        bytes.length === 2 ? [bits.slice(0, 5), bits.slice(5)] : [bits.slice(0, 4), bits.slice(4, 10), bits.slice(10)];
      return word(
        `${char} is code point ${cp}. What are its UTF-8 bytes, in hex, as \`"${char}".encode().hex(" ")\` would print them?`,
        hex,
        {
          accept: [hex.replace(/ /g, "")],
          check: `"${char}".encode().hex(" ")`,
          explanation: `${cp} is below ${bytes.length === 2 ? "2048, so it takes two bytes, 110xxxxx 10xxxxxx" : "65536 and at least 2048, so it takes three bytes, 1110xxxx 10xxxxxx 10xxxxxx"}. In ${bits.length} bits it is ${bits}, which splits as ${split.join(" ")}, and filling the patterns gives ${bytes.map((b) => b.toString(2)).join(" ")}, which is ${hex}.`,
          hints: [
            "First decide from the size of the code point how many bytes it takes.",
            "Write the code point in binary and share its bits out among the x places, highest first.",
          ],
        },
      );
    },
  }),
  slow({
    id: "sys.bytes.write",
    concept: "sys.bytes",
    slot: "by-bytes",
    make(rng) {
      const kind = rng.pick(["count", "checksum", "xor"] as const);
      if (kind === "count") {
        const { text } = rng.pick(WORDS);
        return program(
          `Define \`count_chars(data)\` that returns how many characters the UTF-8 bytes \`data\` hold, without decoding them: count the bytes that start a character, which are all but those whose top two bits are 10. Then print \`count_chars("${text}".encode())\`.`,
          {
            fileName: "count_chars.py",
            starterCode: "def count_chars(data):\n    return len(data)\n",
            tests: `def test_ascii():\n    expect_equal(count_chars(b""), 0)\n    expect_equal(count_chars(b"hello"), 5)\n\n\ndef test_wider():\n    expect_equal(count_chars("é".encode()), 1)\n    expect_equal(count_chars("₹100".encode()), 4)\n    expect_equal(count_chars(bytes.fromhex("f09d94b8")), 1)\n\n\ndef test_agrees_with_python():\n    for text in ["naïve", "日本語", "Ελλάδα", "a€b"]:\n        expect_equal(count_chars(text.encode()), len(text))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${[...text].length}\n`)})\n`,
          },
          `def count_chars(data):\n    count = 0\n    for b in data:\n        if b & 0xC0 != 0x80:\n            count += 1\n    return count\n\n\nprint(count_chars("${text}".encode()))\n`,
          [
            "Looping over bytes gives each byte as an integer.",
            "b & 0xC0 keeps the top two bits of b; a continuing byte gives 0x80.",
          ],
        );
      }
      if (kind === "checksum") {
        const name = rng.pick(["model.bin", "weights", "hello", "Bedrock", "data.csv", "notes.txt", "ping"]);
        const sum = [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % 256;
        return program(
          `A simple checksum adds up every byte of some data and keeps the sum modulo 256, so it fits in one byte. Define \`checksum(data)\` that returns it for the bytes \`data\`. Then print \`checksum(b"${name}")\`.`,
          {
            fileName: "checksum.py",
            starterCode: "def checksum(data):\n    return 0\n",
            tests: `def test_small():\n    expect_equal(checksum(b""), 0)\n    expect_equal(checksum(b"\\x01\\x02\\x03"), 6)\n\n\ndef test_wraps():\n    expect_equal(checksum(b"\\xff\\x01"), 0)\n    expect_equal(checksum(b"\\xff" * 3), 253)\n\n\ndef test_one_byte_changed():\n    expect_equal(checksum(b"abc") == checksum(b"abd"), False)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${sum}\n`)})\n`,
          },
          `def checksum(data):\n    total = 0\n    for b in data:\n        total = (total + b) % 256\n    return total\n\n\nprint(checksum(b"${name}"))\n`,
          ["Each byte of the data is an integer from 0 to 255.", "Keep the total modulo 256 as you go, or at the end."],
        );
      }
      const message = rng.pick(["attack", "secret", "bedrock", "hello", "binary", "memory", "kernel"]);
      const key = rng.pick(["k", "z", "Q", "7", "#"]);
      const xored = [...message].map((c) => c.charCodeAt(0) ^ key.charCodeAt(0));
      return program(
        `Define \`xor_bytes(data, key)\` that returns new bytes, each byte of \`data\` combined by \`^\` with the byte of \`key\` at the same index, starting \`key\` again from its first byte whenever it runs out. Doing it twice with the same key gives the data back. Then print \`xor_bytes(b"${message}", b"${key}").hex()\`.`,
        {
          fileName: "xor.py",
          starterCode: "def xor_bytes(data, key):\n    return data\n",
          tests: `def test_one_byte_key():\n    expect_equal(xor_bytes(b"\\x0f\\xf0", b"\\xff"), b"\\xf0\\x0f")\n\n\ndef test_longer_key():\n    expect_equal(xor_bytes(b"\\x00\\x00\\x00", b"\\x01\\x02"), b"\\x01\\x02\\x01")\n\n\ndef test_twice():\n    data = b"Bytes, text and byte order"\n    expect_equal(xor_bytes(xor_bytes(data, b"key"), b"key"), data)\n\n\ndef test_returns_bytes():\n    expect_equal(type(xor_bytes(b"ab", b"c")), bytes)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${hexBytes(xored).replace(/ /g, "")}\n`)})\n`,
        },
        `def xor_bytes(data, key):\n    out = bytearray()\n    for i, b in enumerate(data):\n        out.append(b ^ key[i % len(key)])\n    return bytes(out)\n\n\nprint(xor_bytes(b"${message}", b"${key}").hex())\n`,
        [
          "Build the answer in a bytearray, then turn it into bytes.",
          "i % len(key) starts the key again from 0 when i passes its end.",
        ],
      );
    },
  }),

  // Byte order.
  quick({
    id: "sys.byte-order.layout",
    concept: "sys.byte-order",
    slot: "bo-order",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const big = [0, 1, 2, 3].map(() => rng.int(0x11, 0xfe));
        if (new Set(big).size < 4 || big.some((b) => hex2(b)[0] === hex2(b)[1])) return null;
        const x = fromBytes(big, "big");
        const order = rng.pick(["little", "big"] as Order[]);
        const bytes = toBytes(x, 4, order);
        const answer = hexBytes(bytes);
        const nibbles = hexBytes(bytes.map((b) => parseInt(hex2(b)[1] + hex2(b)[0], 16)));
        const pairs = hexBytes([bytes[1], bytes[0], bytes[3], bytes[2]]);
        const item = word(
          `How is the 32-bit integer 0x${hexDigits(x, 4)} stored ${order}-endian, byte by byte from the lowest address?`,
          answer,
          {
            accept: [answer.replace(/ /g, "")],
            check: `(0x${hexDigits(x, 4)}).to_bytes(4, "${order}").hex(" ")`,
            explanation:
              order === "little"
                ? `Little-endian puts the lowest byte at the lowest address. The bytes of 0x${hexDigits(x, 4)}, highest first, are ${hexBytes(big)}, so they are stored the other way round: ${answer}. Whole bytes are reversed, not single hex digits.`
                : `Big-endian puts the highest byte at the lowest address, so the bytes go in the order the number is written: ${answer}.`,
            hints: [
              "Split the number into its four bytes, two hex digits each.",
              `Which byte does ${order}-endian put first?`,
            ],
          },
        );
        return { ...item, wrong: mistakes(answer, [hexBytes(toBytes(x, 4, other(order))), nibbles, pairs]) };
      });
    },
  }),
  quick({
    id: "sys.byte-order.read",
    concept: "sys.byte-order",
    slot: "bo-order",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const order = rng.pick(["little", "big"] as Order[]);
        const high = rng.int(1, 9);
        const low = rng.int(0x10, 0xfe);
        const bytes = order === "big" ? [high, low] : [low, high];
        const value = high * 256 + low;
        const text = hexBytes(bytes);
        const wrong = mistakes(
          String(value),
          [fromBytes(bytes, other(order)), high + low, low * 16 + high, value + 256].map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(`What is \`int.from_bytes(bytes.fromhex("${text}"), "${order}")\`?`, value, {
          check: `int.from_bytes(bytes.fromhex("${text}"), "${order}")`,
          explanation: `${order === "big" ? "Big-endian: the first byte is the high one" : "Little-endian: the first byte is the low one"}. The high byte is 0x${hex2(high)}, worth ${high} × 256, and the low byte is 0x${hex2(low)}, which is ${low}: ${high * 256} + ${low} = ${value}.`,
          hints: [
            "Which of the two bytes is the high one in this order?",
            "The high byte is worth 256 times its value.",
          ],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.byte-order.calcsize",
    concept: "sys.byte-order",
    slot: "bo-struct",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const length = rng.int(2, 4);
        const codes = Array.from({ length }, () => rng.pick(["b", "B", "h", "H", "i", "I", "q", "Q", "f", "d"]));
        const order = rng.pick(["<", ">"]);
        const format = order + codes.join("");
        const value = codes.reduce((n, c) => n + SIZE[c], 0);
        const wrong = mistakes(
          String(value),
          [nativeSize(codes), length, 4 * length, value + 2, value - 1].map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(`What is \`struct.calcsize("${format}")\`?`, value, {
          check: `__import__("struct").calcsize("${format}")`,
          explanation: `With ${order} the fields are packed with no gaps, so the size is their sum: ${codes
            .map((c) => `${c} is ${CODE_WORDS[c]}`)
            .join(", ")}, which makes ${codes.map((c) => SIZE[c]).join(" + ")} = ${value}.`,
          hints: ["b, h, i and q are 1, 2, 4 and 8 bytes; capitals are the same sizes.", "f is 4 bytes and d is 8."],
        });
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.byte-order.misread",
    concept: "sys.byte-order",
    slot: "bo-order",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const x = rng.int(260, 4000);
        if (x % 256 === 0) return null;
        const order = rng.pick(["little", "big"] as Order[]);
        const bytes = toBytes(x, 2, order);
        const value = fromBytes(bytes, other(order));
        if (value === x) return null;
        return number(
          `One program writes ${x} as a 2-byte ${order}-endian unsigned integer, and another reads the two bytes as ${other(order)}-endian. What number does it read?`,
          value,
          {
            check: `int.from_bytes((${x}).to_bytes(2, "${order}"), "${other(order)}")`,
            explanation: `${x} is 0x${hexDigits(x, 2)}, so ${order}-endian writes ${hexBytes(bytes)}. Read ${other(order)}-endian, the bytes swap roles: 0x${hexDigits(value, 2)}, which is ${Math.floor(value / 256)} × 256 + ${value % 256} = ${value}.`,
            hints: [
              `Write ${x} in hex as two bytes.`,
              "The bytes stay in place; only which one counts as high changes.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sys.byte-order.signed",
    concept: "sys.byte-order",
    slot: "bo-struct",
    seconds: 75,
    make(rng) {
      const v = -rng.int(2, 3000);
      const order = rng.pick(["little", "big"] as Order[]);
      const bytes = toBytes(v, 2, order);
      const text = hexBytes(bytes);
      const unsigned = fromBytes(bytes, order);
      return number(`What is \`int.from_bytes(bytes.fromhex("${text}"), "${order}", signed=True)\`?`, v, {
        check: `int.from_bytes(bytes.fromhex("${text}"), "${order}", signed=True)`,
        explanation: `Read ${order}-endian, the bytes are 0x${hexDigits(unsigned, 2)}, which is ${unsigned} unsigned. Its top bit is set, so as a signed 16-bit integer it is 65536 less: ${unsigned} − 65536 = ${minus(v)}.`,
        hints: [
          "First read the two bytes as an unsigned number.",
          "With the top bit set, the signed reading is 2 to the 16 less.",
        ],
      });
    },
  }),
  slow({
    id: "sys.byte-order.write",
    concept: "sys.byte-order",
    slot: "bo-struct",
    make(rng) {
      const kind = rng.pick(["swap", "read", "points"] as const);
      if (kind === "swap") {
        const x = rng.int(0x1000000, 0x7fffffff);
        const swapped = fromBytes(toBytes(x, 4, "little"), "big");
        return program(
          `Define \`swap32(x)\` that returns the 32-bit unsigned integer \`x\` with the order of its four bytes reversed, using shifts and masks. Then print \`hex(swap32(0x${x.toString(16)}))\`.`,
          {
            fileName: "swap.py",
            starterCode: "def swap32(x):\n    return x\n",
            tests: `def test_examples():\n    expect_equal(swap32(0x12345678), 0x78563412)\n    expect_equal(swap32(1), 0x01000000)\n    expect_equal(swap32(0xFF000000), 0xFF)\n    expect_equal(swap32(0), 0)\n\n\ndef test_twice():\n    for x in [7, 0xDEADBEEF, 2 ** 32 - 1, 0x00FF00FF]:\n        expect_equal(swap32(swap32(x)), x)\n\n\ndef test_agrees_with_python():\n    for x in [258, 0xCAFE0123, 123456789]:\n        expect_equal(swap32(x), int.from_bytes(x.to_bytes(4, "little"), "big"))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`0x${swapped.toString(16)}\n`)})\n`,
          },
          `def swap32(x):\n    out = 0\n    for _ in range(4):\n        out = (out << 8) | (x & 0xFF)\n        x >>= 8\n    return out\n\n\nprint(hex(swap32(0x${x.toString(16)})))\n`,
          [
            "x & 0xFF is the lowest byte, and x >> 8 brings the next one down.",
            "The lowest byte of x becomes the highest of the answer.",
          ],
        );
      }
      if (kind === "read") {
        const xs = [rng.int(1, 300), rng.int(70000, 900000), rng.int(1, 9) * 16777216 + rng.int(0, 255)];
        const data = xs.flatMap((x) => toBytes(x, 4, "big"));
        return program(
          `A file holds 32-bit unsigned integers one after another, big-endian. Define \`read_u32s(data)\` that returns the list of them in the bytes \`data\`, whose length is a multiple of 4, working each out from its bytes with shifts rather than with \`int.from_bytes\` or \`struct\`. Then print \`read_u32s(bytes.fromhex("${hexBytes(data).replace(/ /g, "")}"))\`.`,
          {
            fileName: "read_words.py",
            starterCode: "def read_u32s(data):\n    return []\n",
            tests: `def test_empty():\n    expect_equal(read_u32s(b""), [])\n\n\ndef test_one():\n    expect_equal(read_u32s(b"\\x00\\x00\\x01\\x00"), [256])\n    expect_equal(read_u32s(b"\\xff\\xff\\xff\\xff"), [2 ** 32 - 1])\n\n\ndef test_several():\n    expect_equal(read_u32s(bytes(range(8))), [0x00010203, 0x04050607])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${xs.join(", ")}]\n`)})\n`,
          },
          `def read_u32s(data):\n    values = []\n    for start in range(0, len(data), 4):\n        x = 0\n        for b in data[start:start + 4]:\n            x = (x << 8) | b\n        values.append(x)\n    return values\n\n\nprint(read_u32s(bytes.fromhex("${hexBytes(data).replace(/ /g, "")}")))\n`,
          [
            "Take the bytes four at a time with range and a slice.",
            "Big-endian starts with the highest byte: shift what you have left by 8 and add each next byte.",
          ],
        );
      }
      const points = [0, 1, 2].map(() => [rng.int(-300, 300), rng.int(-300, 300)] as const);
      const total = points.reduce((n, [x, y]) => n + x + y, 0);
      return program(
        `A drawing is saved as points, each two signed 16-bit integers \`x\` and \`y\`, little-endian, one point after another. Define \`pack_points(points)\` that returns the bytes for a list of \`(x, y)\` tuples and \`unpack_points(data)\` that returns the list back, using \`struct\`. Then print \`len(pack_points(pts))\` and \`sum(x + y for x, y in unpack_points(pack_points(pts)))\` on one line, with \`pts = ${tuples(points)}\`.`,
        {
          fileName: "points.py",
          starterCode: `import struct\n\n\ndef pack_points(points):\n    return b""\n\n\ndef unpack_points(data):\n    return []\n\n\npts = ${tuples(points)}\n`,
          tests: `def test_pack():\n    expect_equal(pack_points([]), b"")\n    expect_equal(pack_points([(1, 2)]), b"\\x01\\x00\\x02\\x00")\n    expect_equal(pack_points([(-1, 256)]), b"\\xff\\xff\\x00\\x01")\n\n\ndef test_unpack():\n    expect_equal(unpack_points(b"\\x05\\x00\\xfe\\xff"), [(5, -2)])\n\n\ndef test_round_trip():\n    pts = [(0, 0), (-32768, 32767), (100, -100)]\n    expect_equal(unpack_points(pack_points(pts)), pts)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${4 * points.length} ${total}\n`)})\n`,
        },
        `import struct\n\n\ndef pack_points(points):\n    return b"".join(struct.pack("<hh", x, y) for x, y in points)\n\n\ndef unpack_points(data):\n    return [struct.unpack("<hh", data[i:i + 4]) for i in range(0, len(data), 4)]\n\n\npts = ${tuples(points)}\nprint(len(pack_points(pts)), sum(x + y for x, y in unpack_points(pack_points(pts))))\n`,
        [
          'struct.pack("<hh", x, y) is the 4 bytes of one point.',
          "To unpack, take the bytes four at a time and unpack each slice.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
