import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Byte order and binary formats, each served as written. */
export const questions = [
  // Byte order.
  written({
    id: "bo-little",
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bo-order",
    prompt:
      "The 32-bit integer 0x0A0B0C0D is stored little-endian at the addresses 100 to 103. Which byte is at address 100, in hex?",
    question: { kind: "word" },
    key: { kind: "word", expected: "0d", accept: ["0x0d", "d"] },
    wrong: ["0a", "0b", "0c"],
    explanation:
      "Little-endian puts the lowest byte at the lowest address. The lowest byte of 0x0A0B0C0D is its last two hex digits, 0d, so the bytes run 0d 0c 0b 0a from address 100 up.",
    hints: ["Which byte does little-endian put first?", "The lowest byte is the last two hex digits."],
    check: '(0x0A0B0C0D).to_bytes(4, "little")[:1].hex()',
  }),
  written({
    id: "bo-port",
    concept: "sys.byte-order",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "bo-order",
    prompt:
      "A network packet holds a port number in two bytes, in network order, which is big-endian: `1f 90`. What is the port?",
    question: { kind: "number" },
    key: { kind: "number", value: 8080 },
    explanation:
      "Big-endian puts the high byte first, so the number is 0x1F90, which is 31 × 256 + 144 = 8080. Read little-endian by mistake, it would be 0x901F, which is 36895.",
    hints: ["Which byte is the high one?", "The high byte is worth 256 times its value."],
    check: 'int.from_bytes(bytes.fromhex("1f90"), "big")',
  }),
  written({
    id: "bo-wrong-order",
    concept: "sys.byte-order",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bo-convert",
    prompt:
      "One program writes 500 to a file as a 4-byte little-endian integer, and another reads those four bytes as big-endian. What number does it read?",
    question: { kind: "number" },
    key: { kind: "number", value: 4093706240 },
    explanation:
      "500 is 0x000001F4, so little-endian writes f4 01 00 00. Read big-endian, those bytes are 0xF4010000, which is 244 × 256 to the 3 + 1 × 256 to the 2 = 4093706240. The wrong order gives no error, only a wrong and much larger number.",
    hints: [
      "Write 500 in hex as four bytes, then in little-endian order.",
      "Read those bytes with the first one highest.",
    ],
    check: 'int.from_bytes((500).to_bytes(4, "little"), "big")',
  }),
  written({
    id: "bo-swap",
    concept: "sys.byte-order",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bo-order",
    prompt:
      "Swapping the byte order of a 32-bit number turns its little-endian bytes into its big-endian ones. What is 0xCAFE0123 with its byte order swapped, as eight hex digits?",
    question: { kind: "word" },
    key: { kind: "word", expected: "2301feca", accept: ["0x2301feca", "23 01 fe ca"] },
    explanation:
      "Its bytes, highest first, are ca fe 01 23. Reversing whole bytes, not single hex digits, gives 23 01 fe ca, which is 0x2301FECA.",
    hints: [
      "Split the number into its four bytes, two hex digits each.",
      "Reverse the order of the bytes, not of the digits.",
    ],
    check: '(0xCAFE0123).to_bytes(4, "little").hex()',
  }),
  written({
    id: "bo-to-bytes",
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bo-convert",
    prompt: "What does this program print?",
    question: { kind: "output", code: 'print((258).to_bytes(2, "little").hex(), (258).to_bytes(2, "big").hex())\n' },
    key: { kind: "output", expected: "0201 0102" },
    wrong: ["0102 0201", "0201 0201", "0102 0102"],
    explanation:
      "258 is 256 + 2, which is 0x0102: a high byte of 01 and a low byte of 02. Little-endian writes the low byte first, 02 01, and big-endian the high byte first, 01 02.",
    hints: ["Write 258 in hex as two bytes.", "Which byte does each order put first?"],
  }),
  written({
    id: "bo-from-bytes",
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-convert",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'data = bytes([1, 0, 0, 0])\nprint(int.from_bytes(data, "little"), int.from_bytes(data, "big"))\n',
    },
    key: { kind: "output", expected: "1 16777216" },
    wrong: ["16777216 1", "1 1", "1 256"],
    explanation:
      "Read little-endian, the first byte is the lowest, so the number is 1. Read big-endian, the first byte is the highest of four, worth 256 to the 3, so the number is 16777216.",
    hints: ["Which byte is the lowest in each order?", "The highest of four bytes is worth 256 × 256 × 256."],
  }),
  written({
    id: "bo-write-convert",
    concept: "sys.byte-order",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bo-convert",
    prompt:
      'Define `to_little(x, n)` that returns the `n` little-endian bytes of the whole number `x`, and `from_little(data)` that reads little-endian bytes back into a whole number, both with shifts and masks rather than `int.to_bytes` and `int.from_bytes`. Then print `to_little(1000, 4).hex()` and `from_little(b"\\x01\\x02")` on one line.',
    question: {
      kind: "code",
      fileName: "little.py",
      starterCode: "def to_little(x, n):\n    return bytes(n)\n\n\ndef from_little(data):\n    return 0\n",
      tests: `def test_to_little():
    expect_equal(to_little(1, 2), b"\\x01\\x00")
    expect_equal(to_little(258, 2), b"\\x02\\x01")
    expect_equal(to_little(0x12345678, 4), b"\\x78\\x56\\x34\\x12")
    expect_equal(to_little(0, 3), b"\\x00\\x00\\x00")


def test_from_little():
    expect_equal(from_little(b"\\x01\\x00\\x00\\x00"), 1)
    expect_equal(from_little(b"\\x00\\x01"), 256)
    expect_equal(from_little(b""), 0)


def test_agrees_with_python():
    for x in [0, 255, 256, 65535, 10 ** 9, 2 ** 63]:
        expect_equal(to_little(x, 8), x.to_bytes(8, "little"))
        expect_equal(from_little(x.to_bytes(8, "little")), x)


def test_program():
    expect_equal(output(), "e8030000 513\\n")
`,
    },
    solution: `def to_little(x, n):
    out = []
    for _ in range(n):
        out.append(x & 0xFF)
        x >>= 8
    return bytes(out)


def from_little(data):
    x = 0
    for k, b in enumerate(data):
        x |= b << (8 * k)
    return x


print(to_little(1000, 4).hex(), from_little(b"\\x01\\x02"))
`,
    hints: [
      "x & 0xFF is the lowest byte of x, and x >> 8 moves the next one down.",
      "Byte k of little-endian data is worth 256 to the k, which is a shift left by 8 × k.",
    ],
  }),
  written({
    id: "bo-signed-bytes",
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "bo-convert",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'data = (-2).to_bytes(2, "big", signed=True)\nprint(data.hex(), int.from_bytes(data, "big", signed=True), int.from_bytes(data, "big"))\n',
    },
    key: { kind: "output", expected: "fffe -2 65534" },
    wrong: ["fffe -2 -2", "feff -2 65534", "0002 -2 2"],
    explanation:
      "−2 in 16 bits of two's complement is ff fe, highest byte first. Read back as signed, those bytes are −2; read as unsigned, the same bytes are 65534, which is 2 to the 16, minus 2. The bytes do not know which was meant.",
    hints: ["−1 is every bit set; −2 is one less.", "The same two bytes read as unsigned are 2 to the 16 more."],
  }),
  written({
    id: "bo-network",
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bo-order",
    prompt:
      "Network order, the byte order of internet protocols, puts the highest byte of a number first. What is it also called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "big-endian", accept: ["big endian", "bigendian", "big"] },
    wrong: ["little-endian", "native order", "middle-endian"],
    explanation:
      "Big-endian puts the highest byte at the lowest address, as the digits are written, and that is network order. Most processors are little-endian, so a program converts each number between the two as it sends and receives.",
    hints: ["Which end of the number comes first?", "The highest byte is the big end."],
    check: '"big-endian"',
  }),

  // Binary formats.
  written({
    id: "bo-calcsize",
    concept: "sys.binary-formats",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bf-struct",
    prompt: 'What is `struct.calcsize("<HIq")`?',
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    wrong: ["16", "3", "12"],
    explanation:
      "With an order given there are no gaps, so the size is the sum of the fields: H is 2 bytes, I is 4 and q is 8, which makes 14. With no order character, the machine's own layout puts 2 bytes of padding after the H, making 16.",
    hints: ["How many bytes is each of H, I and q?", "With < there is no padding between fields."],
    check: '__import__("struct").calcsize("<HIq")',
  }),
  written({
    id: "bo-signed",
    concept: "sys.binary-formats",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bf-struct",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import struct\n\ndata = b"\\xff\\xff"\nprint(struct.unpack("<H", data)[0], struct.unpack("<h", data)[0])\n',
    },
    key: { kind: "output", expected: "65535 -1" },
    wrong: ["-1 65535", "65535 65535", "255 -1"],
    explanation:
      "Both read the same 16 bits, all ones. H reads them as unsigned, 2 to the 16, minus 1, which is 65535, and h as two's complement, where all ones is −1.",
    hints: ["Which of h and H is signed?", "What is the pattern of sixteen ones in each reading?"],
  }),
  written({
    id: "bo-header",
    concept: "sys.binary-formats",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bf-struct",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import struct\n\nheader = bytes.fromhex("4d 4f 44 4c 00 03 00 00 01 00")\nmagic, version, count = struct.unpack(">4sHI", header)\nprint(magic.decode(), version, count)\n',
    },
    key: { kind: "output", expected: "MODL 3 256" },
    explanation:
      "4s takes the first four bytes, 4d 4f 44 4c, the ASCII codes of MODL. The format is big-endian, so H reads 00 03 as 3 and I reads 00 00 01 00 as 0x100, which is 256.",
    hints: [
      "4d is 77, the code of M, and the next three follow on.",
      "> means big-endian: the first byte of each field is the highest.",
    ],
  }),
  written({
    id: "bo-write-record",
    concept: "sys.binary-formats",
    mode: "reasoning",
    difficulty: 1,
    slot: "bf-records",
    prompt:
      'A scores file holds records of 12 bytes: a name as UTF-8, padded with zero bytes to 8, then a score as a 4-byte unsigned little-endian integer. Define `write_record(name, score)` that returns a record\'s bytes and `read_record(data)` that returns the tuple `(name, score)`, using `struct`. Then print `write_record("asha", 300).hex()`.',
    question: {
      kind: "code",
      fileName: "records.py",
      starterCode:
        'import struct\n\n\ndef write_record(name, score):\n    return b""\n\n\ndef read_record(data):\n    return ("", 0)\n',
      tests: `def test_write():
    record = write_record("ravi", 70000)
    expect_equal(len(record), 12)
    expect_equal(record[:8], b"ravi\\x00\\x00\\x00\\x00")
    expect_equal(record[8:], b"\\x70\\x11\\x01\\x00")


def test_read():
    expect_equal(read_record(bytes.fromhex("6d6565726100000005000000")), ("meera", 5))


def test_round_trip():
    for name, score in [("a", 0), ("zoë", 1), ("abcdefgh", 2 ** 32 - 1)]:
        expect_equal(read_record(write_record(name, score)), (name, score))


def test_program():
    expect_equal(output(), "61736861000000002c010000\\n")
`,
    },
    solution: `import struct


def write_record(name, score):
    return struct.pack("<8sI", name.encode(), score)


def read_record(data):
    raw, score = struct.unpack("<8sI", data)
    return raw.rstrip(b"\\x00").decode(), score


print(write_record("asha", 300).hex())
`,
    hints: [
      'The format "<8sI" is 8 raw bytes, padded with zeros by struct, then a 4-byte unsigned integer, little-endian.',
      "Encode the name before packing it, and strip the zero bytes before decoding it.",
    ],
  }),
  written({
    id: "bf-format",
    concept: "sys.binary-formats",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "bf-struct",
    prompt:
      'A record is a little-endian unsigned 32-bit integer followed by a signed 16-bit one, the format `"<Ih"`. What is `struct.unpack("<Ih", bytes.fromhex("01 00 00 00 fe ff"))[1]`?',
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["65534", "-257", "254"],
    explanation:
      "I takes the first 4 bytes, so the h is the last two, fe ff. < puts the low byte first, so they are 0xFFFE, which is 65534 unsigned; h is signed, and with its top bit set that is 65534 − 65536 = −2.",
    hints: ["I is 4 bytes, so which two bytes are the h?", "h is signed: is the top bit of its 16 bits set?"],
    check: '__import__("struct").unpack("<Ih", bytes.fromhex("01 00 00 00 fe ff"))[1]',
  }),
  written({
    id: "bf-unpack-many",
    concept: "sys.binary-formats",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "bf-struct",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import struct\n\ndata = bytes.fromhex("0100 0200 0300 ffff")\nprint(struct.unpack("<3H", data[:6]), struct.unpack("<h", data[6:])[0])\n',
    },
    key: { kind: "output", expected: "(1, 2, 3) -1" },
    wrong: ["(256, 512, 768) -1", "(1, 2, 3) 65535", "[1, 2, 3] -1"],
    explanation:
      "<3H reads three little-endian unsigned 2-byte integers: 01 00 is 1, 02 00 is 2 and 03 00 is 3, returned as a tuple. ff ff as a signed 2-byte integer is −1; as unsigned it would be 65535. unpack always returns a tuple, so [0] takes the one value out.",
    hints: ["Little-endian: the first byte of each pair is the low one.", "h is signed."],
  }),
  written({
    id: "bf-length-prefix",
    concept: "sys.binary-formats",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bf-records",
    prompt:
      "A file holds strings one after another, each as a 2-byte little-endian length and then that many bytes. It starts `05 00 68 65 6c 6c 6f 03 00 ...`. At what offset, counting from 0, do the second string's own bytes begin?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "Offsets 0 and 1 hold the first length, 05 00, which is 5, so the first string's bytes are offsets 2 to 6, hello. The second length is at offsets 7 and 8, 03 00, so the second string's bytes begin at offset 9.",
    hints: [
      "Read the first length: two bytes, little-endian.",
      "Each string takes 2 bytes of length plus its own bytes.",
    ],
    check: "2 + 5 + 2",
  }),
  written({
    id: "bf-iter",
    concept: "sys.binary-formats",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bf-records",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'import struct\n\ndata = struct.pack("<3h", 300, -2, 7)\nprint(len(data), [x for (x,) in struct.iter_unpack("<h", data)], data[2])\n',
    },
    key: { kind: "output", expected: "6 [300, -2, 7] 254" },
    explanation:
      "Three 2-byte fields make 6 bytes, and iter_unpack reads them back one 1-tuple at a time. −2 is fe ff little-endian, and it starts at offset 2, so data[2] is its low byte, fe, which is 254.",
    hints: ["How many bytes is each h?", "Which byte of −2 comes first, little-endian?"],
  }),
  written({
    id: "bf-write-strings",
    concept: "sys.binary-formats",
    mode: "reasoning",
    difficulty: 1,
    slot: "bf-records",
    prompt:
      'A file of names starts with a 4-byte little-endian count, then holds each name as a 1-byte length and its UTF-8 bytes. Define `write_names(names)`, which returns the bytes for a list of names, and `read_names(data)`, which reads them back, raising `ValueError` if the data ends before the count says it should. Use `struct` for the count. Then print `write_names(["ab", "é"]).hex(" ")`.',
    question: {
      kind: "code",
      fileName: "names.py",
      starterCode: `import struct


def write_names(names):
    return b""


def read_names(data):
    return []
`,
      tests: `def test_write():
    expect_equal(write_names([]), b"\\x00\\x00\\x00\\x00")
    expect_equal(write_names(["ab"]), b"\\x01\\x00\\x00\\x00\\x02ab")


def test_lengths_are_bytes():
    expect_equal(write_names(["₹"])[4], 3)


def test_round_trip():
    for names in [[], ["a"], ["Asha", "Ravi", "日本", ""]]:
        expect_equal(read_names(write_names(names)), names)


def test_too_short():
    for data in [b"\\x02\\x00\\x00\\x00\\x01a", b"\\x01\\x00\\x00\\x00\\x05ab"]:
        try:
            read_names(data)
        except ValueError:
            pass
        else:
            expect_equal("read_names raised ValueError", "it did not")


def test_program():
    expect_equal(output(), "02 00 00 00 02 61 62 02 c3 a9\\n")
`,
    },
    solution: `import struct


def write_names(names):
    out = bytearray(struct.pack("<I", len(names)))
    for name in names:
        raw = name.encode()
        out.append(len(raw))
        out += raw
    return bytes(out)


def read_names(data):
    (count,) = struct.unpack_from("<I", data, 0)
    offset = 4
    names = []
    for _ in range(count):
        if offset >= len(data):
            raise ValueError("the data ends early")
        n = data[offset]
        raw = data[offset + 1 : offset + 1 + n]
        if len(raw) < n:
            raise ValueError("the data ends early")
        names.append(raw.decode())
        offset += 1 + n
    return names


print(write_names(["ab", "é"]).hex(" "))
`,
    hints: [
      "Encode each name first: its length is its length in bytes.",
      "Keep an offset as you read, and move it on by 1 plus each name's length.",
    ],
  }),
];
