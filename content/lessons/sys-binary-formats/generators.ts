import "server-only";
import { mistakes } from "@/content/algebra";
import { number, program, quick, retry, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { fromBytes, hex2, hexBytes, type Order, toBytes } from "@/lib/viz/bytes";

const minus = (x: number) => String(x).replace("-", "−");
const other = (order: Order): Order => (order === "little" ? "big" : "little");
const hexDigits = (x: number, width: number) =>
  x
    .toString(16)
    .toUpperCase()
    .padStart(2 * width, "0");

/** A list of (x, y) tuples as Python writes it. */
const tuples = (points: readonly (readonly [number, number])[]) =>
  `[${points.map(([x, y]) => `(${x}, ${y})`).join(", ")}]`;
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
const CODES = Object.keys(SIZE);
const ORDINALS = ["first", "second", "third", "fourth", "fifth"];

/** A format's size with the machine's own layout, each field starting at a multiple of its size, as struct.calcsize gives it with no order. */
function nativeSize(codes: string[]): number {
  let at = 0;
  for (const c of codes) at = Math.ceil(at / SIZE[c]) * SIZE[c] + SIZE[c];
  return at;
}

/** Where a field starts with the machine's own layout, for the mistake of forgetting the order character. */
function nativeOffset(codes: string[], index: number): number {
  const before = nativeSize(codes.slice(0, index));
  const size = SIZE[codes[index]];
  return Math.ceil(before / size) * size;
}

const sum = (codes: string[]) => codes.reduce((n, c) => n + SIZE[c], 0);

const templates: Generator[] = [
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
    id: "sys.binary-formats.calcsize",
    concept: "sys.binary-formats",
    slot: "bf-struct",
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
    slot: "bo-convert",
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
    slot: "bo-convert",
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
    slot: "bo-convert",
    make(rng) {
      const kind = rng.pick(["swap", "read"] as const);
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
      {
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
    },
  }),
  quick({
    id: "sys.binary-formats.offset",
    concept: "sys.binary-formats",
    slot: "bf-records",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const length = rng.int(3, 5);
        const codes = Array.from({ length }, () => rng.pick(CODES));
        const index = rng.int(1, length - 1);
        const format = "<" + codes.join("");
        const value = sum(codes.slice(0, index));
        const wrong = mistakes(
          String(value),
          [value + SIZE[codes[index]], nativeOffset(codes, index), index, value - 1, 4 * index].map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `A record has the format \`"${format}"\`. At what byte offset does its ${ORDINALS[index]} field, \`${codes[index]}\`, start?`,
          value,
          {
            check: `__import__("struct").calcsize("<${codes.slice(0, index).join("")}")`,
            explanation: `With < the fields follow one another with no gaps, so a field starts where the ones before it end. ${
              index === 1
                ? `The field before it is ${codes[0]}, ${CODE_WORDS[codes[0]]}, which takes ${value} byte${value === 1 ? "" : "s"}`
                : `The fields before it are ${codes
                    .slice(0, index)
                    .map((c) => `${c}, ${CODE_WORDS[c]}`)
                    .join("; ")}, which take ${codes
                    .slice(0, index)
                    .map((c) => SIZE[c])
                    .join(" + ")} = ${value} bytes`
            }, so it starts at offset ${value}.`,
            hints: [
              "Offsets count from 0, so a field starts at the total size of the fields before it.",
              "b, h, i and q are 1, 2, 4 and 8 bytes; capitals are the same sizes, f is 4 and d is 8.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.binary-formats.file-size",
    concept: "sys.binary-formats",
    slot: "bf-records",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const header = ["4s", ...Array.from({ length: rng.int(1, 2) }, () => rng.pick(["H", "I", "B"]))];
        const record = Array.from({ length: rng.int(2, 3) }, () => rng.pick(["b", "h", "H", "i", "I", "f", "d"]));
        const count = rng.int(3, 40);
        const headerSize = 4 + sum(header.slice(1));
        const recordSize = sum(record);
        if (nativeSize(record) === recordSize) return null;
        const value = headerSize + count * recordSize;
        const head = "<" + header.join("");
        const rec = "<" + record.join("");
        return number(
          `A file starts with a header in the format \`"${head}"\`, whose last field is a count of ${count}, and then holds that many records in the format \`"${rec}"\`, one after another. How many bytes long is the file?`,
          value,
          {
            check: `__import__("struct").calcsize("${head}") + ${count} * __import__("struct").calcsize("${rec}")`,
            explanation: `The header is 4 bytes for the 4s and ${header
              .slice(1)
              .map((c) => SIZE[c])
              .join(" + ")} for the rest, ${headerSize} in all. Each record is ${record
              .map((c) => SIZE[c])
              .join(
                " + ",
              )} = ${recordSize} bytes, with no gaps since the format starts with <, so ${count} of them take ${count * recordSize}. The file is ${headerSize} + ${count * recordSize} = ${value} bytes.`,
            hints: [
              "Work out the header's size and one record's size first.",
              "< packs the fields with no gaps, so a size is the sum of its fields' sizes.",
            ],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.binary-formats.write",
    concept: "sys.binary-formats",
    slot: "bf-records",
    make(rng) {
      const kind = rng.pick(["points", "header"] as const);
      if (kind === "header") {
        const version = rng.int(1, 9);
        const count = rng.int(2, 60000);
        const data = [..."BRCK"]
          .map((c) => c.charCodeAt(0))
          .concat(toBytes(version, 2, "little"), toBytes(count, 4, "little"));
        const text = hexBytes(data).replace(/ /g, "");
        return program(
          `A model file starts with a 10-byte header: the four bytes \`b"BRCK"\`, then a 2-byte version and a 4-byte count of tensors, both unsigned and little-endian. Define \`read_header(data)\` that returns the tuple \`(version, count)\`, raising \`ValueError\` if \`data\` is shorter than 10 bytes or does not start with \`b"BRCK"\`. Then print \`read_header(bytes.fromhex("${text}"))\`.`,
          {
            fileName: "header.py",
            starterCode: "import struct\n\n\ndef read_header(data):\n    return (0, 0)\n",
            tests: `def test_reads():\n    expect_equal(read_header(b"BRCK\\x02\\x00\\xe8\\x03\\x00\\x00"), (2, 1000))\n    expect_equal(read_header(b"BRCK\\x01\\x01\\x00\\x00\\x01\\x00extra"), (257, 65536))\n\n\ndef test_rejects():\n    for data in [b"", b"BRCK\\x01", b"PNG\\x00\\x01\\x00\\x01\\x00\\x00\\x00"]:\n        try:\n            read_header(data)\n        except ValueError:\n            pass\n        else:\n            expect_equal("read_header raised ValueError", "it did not")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`(${version}, ${count})\n`)})\n`,
          },
          `import struct\n\n\ndef read_header(data):\n    if len(data) < 10:\n        raise ValueError("too short for a header")\n    magic, version, count = struct.unpack_from("<4sHI", data)\n    if magic != b"BRCK":\n        raise ValueError("not a BRCK file")\n    return (version, count)\n\n\nprint(read_header(bytes.fromhex("${text}")))\n`,
          [
            'The format "<4sHI" is the whole header: 4 raw bytes, an H and an I.',
            "unpack_from reads from the start of data and ignores anything after the header.",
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
