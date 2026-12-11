import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, retry, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { encode, hex2, hexBytes, uPlus, utf8Length, utf8Of } from "@/lib/viz/bytes";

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

const templates: Generator[] = [
  // Bytes and hex dumps.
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
  quick({
    id: "sys.bytes.slice",
    concept: "sys.bytes",
    slot: "by-bytes",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const data = Array.from({ length: 6 }, () => rng.int(0x10, 0xfe));
        const i = rng.int(0, 2);
        const j = rng.int(i + 2, 5);
        const k = rng.int(1, 3);
        const hex = hexBytes(data);
        const code = `data = bytes.fromhex("${hex}")\nprint(data[${i}:${j}].hex(" "), data[-${k}])\n`;
        const right = `${hexBytes(data.slice(i, j))} ${data[data.length - k]}`;
        const wrong = mistakes(right, [
          `${hexBytes(data.slice(i, j + 1))} ${data[data.length - k]}`,
          `${hexBytes(data.slice(i, j))} ${hex2(data[data.length - k])}`,
          `${hexBytes(data.slice(i, j))} ${data[k]}`,
          `${hexBytes(data.slice(i + 1, j + 1))} ${data[data.length - k]}`,
        ]);
        if (wrong.length < 3 || new Set(data).size < 6 || /^\d\d$/.test(hex2(data[data.length - k]))) return null;
        const item = output(code, right, {
          explanation: `A slice of bytes is more bytes: data[${i}:${j}] runs from index ${i} up to but not including ${j}, ${hexBytes(data.slice(i, j))}. Indexing gives one byte as an integer: data[-${k}] is the ${k === 1 ? "last" : `${k === 2 ? "second" : "third"} from last`} byte, 0x${hex2(data[data.length - k])}, which is ${data[data.length - k]}.`,
          hints: [
            "A slice stops just before its second index.",
            "Indexing bytes gives an integer, printed in decimal.",
          ],
        });
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.bytes.sum",
    concept: "sys.bytes",
    slot: "by-bytes",
    seconds: 75,
    make(rng) {
      const data = Array.from({ length: 3 }, () => rng.int(0x0a, 0xf5));
      const hex = hexBytes(data);
      const total = data.reduce((n, b) => n + b, 0);
      return number(`What is \`sum(bytes.fromhex("${hex}"))\`?`, total, {
        check: `sum(bytes.fromhex("${hex}"))`,
        explanation: `Looping over bytes, as sum does, gives each byte as an integer: ${data.map((b) => `0x${hex2(b)} is ${b}`).join(", ")}, which add to ${total}.`,
        hints: ["sum adds the integers the bytes hold.", "Each byte's first hex digit is worth 16 times its value."],
      });
    },
  }),
  slow({
    id: "sys.bytes.write",
    concept: "sys.bytes",
    slot: "by-dump",
    make(rng) {
      const kind = rng.pick(["checksum", "xor"] as const);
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

  // UTF-8.
  quick({
    id: "sys.utf8.code-point",
    concept: "sys.utf8",
    slot: "u8-encode",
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
  short({
    id: "sys.utf8.by-hand",
    concept: "sys.utf8",
    slot: "u8-encode",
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
  quick({
    id: "sys.utf8.len",
    concept: "sys.utf8",
    slot: "u8-decode",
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
  short({
    id: "sys.utf8.chars",
    concept: "sys.utf8",
    slot: "u8-decode",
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
  slow({
    id: "sys.utf8.write",
    concept: "sys.utf8",
    slot: "u8-decode",
    make(rng) {
      const kind = rng.pick(["count", "truncate"] as const);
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
      const { text } = rng.pick(WORDS.filter((w) => utf8Length(w.text) >= 6));
      const limit = rng.int(3, utf8Length(text) - 1);
      let cut = limit;
      const bytes = encode(text).flatMap((c) => c.bytes);
      while (cut > 0 && cut < bytes.length && (bytes[cut] & 0xc0) === 0x80) cut -= 1;
      const kept = new TextDecoder().decode(new Uint8Array(bytes.slice(0, cut)));
      return program(
        `A database column holds at most a fixed number of bytes of UTF-8. Define \`truncate(data, limit)\` that returns the longest start of the UTF-8 bytes \`data\` that is at most \`limit\` bytes and never cuts a character in half, so that it still decodes. Then print \`truncate("${text}".encode(), ${limit}).decode()\`.`,
        {
          fileName: "truncate.py",
          starterCode: "def truncate(data, limit):\n    return data[:limit]\n",
          tests: `def test_fits():\n    expect_equal(truncate(b"hello", 10), b"hello")\n    expect_equal(truncate(b"hello", 5), b"hello")\n\n\ndef test_ascii():\n    expect_equal(truncate(b"hello", 3), b"hel")\n\n\ndef test_never_splits():\n    data = "₹100".encode()\n    expect_equal(truncate(data, 1), b"")\n    expect_equal(truncate(data, 2), b"")\n    expect_equal(truncate(data, 3), "₹".encode())\n    expect_equal(truncate("café".encode(), 4), b"caf")\n\n\ndef test_always_decodes():\n    data = "naïve 日本語 €5".encode()\n    for limit in range(len(data) + 1):\n        cut = truncate(data, limit)\n        expect_equal(len(cut) <= limit, True)\n        expect_equal(data.startswith(cut), True)\n        cut.decode()\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${kept}\n`)})\n`,
        },
        `def truncate(data, limit):\n    if len(data) <= limit:\n        return data\n    cut = limit\n    while cut > 0 and data[cut] & 0xC0 == 0x80:\n        cut -= 1\n    return data[:cut]\n\n\nprint(truncate("${text}".encode(), ${limit}).decode())\n`,
        [
          "If the byte just after the cut is a continuation byte, the cut is inside a character.",
          "Move the cut back until the next byte starts a character: its top two bits are not 10.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
