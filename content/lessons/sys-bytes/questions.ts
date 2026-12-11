import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Bytes, text and byte order, each served as written. */
export const questions = [
  // Bytes and UTF-8.
  written({
    id: "by-index",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "by-bytes",
    prompt: "What does this program print?",
    question: { kind: "output", code: 'data = b"ABC"\nprint(data[1], data[1:2], data[-1] - data[0])\n' },
    key: { kind: "output", expected: "66 b'B' 2" },
    wrong: ["B b'B' 2", "66 66 2", "b'B' b'B' 2"],
    explanation:
      "Indexing bytes gives an integer, the byte's value: B is 66. Slicing gives bytes, b'B'. And the last byte, C, is 67, so 67 − 65 = 2.",
    hints: ["What type does indexing bytes give, and what type does slicing give?", "A is 65 in ASCII."],
  }),
  written({
    id: "by-hex",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "by-bytes",
    prompt: 'What is `bytes.fromhex("ff10")[1]`?',
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["10", "255", "1"],
    explanation: "The hex text is two bytes, ff and 10, and index 1 is the second of them. 0x10 is 1 × 16 + 0 = 16.",
    hints: ["Every two hex digits are one byte.", "Index 1 is the second byte; turn its hex into decimal."],
    check: 'bytes.fromhex("ff10")[1]',
  }),
  written({
    id: "by-bytearray",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "by-bytes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'buf = bytearray(b"cat")\nbuf[0] = ord("b")\nbuf.append(ord("s"))\nprint(buf.decode(), len(buf))\n',
    },
    key: { kind: "output", expected: "bats 4" },
    wrong: ["cats 4", "bats 3", "bat 4"],
    explanation:
      "A bytearray can be changed in place. Setting byte 0 to the code of b makes it bat, appending the code of s makes it bats, and it now holds 4 bytes.",
    hints: ["A bytearray, unlike bytes, can be changed.", "What does each line do to the bytes?"],
  }),
  written({
    id: "by-len",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "by-utf8",
    prompt: 'The euro sign, €, is U+20AC. What is `len("€5".encode())`?',
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "3", "5"],
    explanation:
      "U+20AC is between U+0800 and U+FFFF, so UTF-8 gives it three bytes, and the digit 5 is ASCII, one byte. That makes 4 bytes for 2 characters.",
    hints: ["len of the bytes counts bytes, not characters.", "Which range of code points does U+20AC fall in?"],
    check: 'len("€5".encode())',
  }),
  written({
    id: "by-utf8-count",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "by-utf8",
    prompt: "How many bytes does UTF-8 use for ß, code point U+00DF?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "4"],
    explanation:
      "U+00DF is 223, which is 128 or more, so it is not ASCII, but it is below U+0800, so it takes two bytes: 110xxxxx 10xxxxxx.",
    hints: ["Is the code point below 128?", "Is it below U+0800?"],
    check: "len(chr(0xDF).encode())",
  }),
  written({
    id: "by-decode-error",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "by-utf8",
    prompt: "This program stops with an error. What is the error's name?",
    question: { kind: "word", code: 'data = "née".encode()\nprint(data[:2].decode())\n' },
    key: { kind: "word", expected: "UnicodeDecodeError" },
    wrong: ["UnicodeEncodeError", "IndexError", "TypeError"],
    explanation:
      "é takes two bytes, c3 a9, so data is n, c3, a9, e. The slice keeps n and c3, the first byte of é without the byte that should follow it, and those bytes are not UTF-8, so decoding them raises UnicodeDecodeError. Encoding the text worked; decoding the cut bytes failed.",
    hints: ["How many bytes does é take?", "Where does the slice cut?"],
    run: "error",
  }),
  written({
    id: "by-count-bytes",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "by-utf8",
    prompt: "The Hindi word नमस्ते is 6 code points, each between U+0900 and U+097F. How many bytes is it in UTF-8?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    explanation:
      "Every code point from U+0800 to U+FFFF takes three bytes, and U+0900 to U+097F lies in that range, so 6 code points take 6 × 3 = 18 bytes.",
    hints: ["Which range of the UTF-8 table holds U+0900?", "How many bytes does each code point in that range take?"],
    check: 'len("नमस्ते".encode())',
  }),
  written({
    id: "by-utf8-bits",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "by-utf8",
    prompt: 'ñ is code point 241. What are its UTF-8 bytes, in hex, as `"ñ".encode().hex(" ")` would print them?',
    question: { kind: "word" },
    key: { kind: "word", expected: "c3 b1", accept: ["c3b1", "0xc3 0xb1"] },
    explanation:
      "241 is 1111 0001, which is 000 1111 0001 in the 11 bits of a two-byte character. The top five, 00011, fill 110xxxxx to give 1100 0011, which is c3, and the low six, 110001, fill 10xxxxxx to give 1011 0001, which is b1.",
    hints: [
      "241 is at least 128 and below 2048, so it takes two bytes: 110xxxxx 10xxxxxx.",
      "Write 241 in 11 bits and split them five and six.",
    ],
    check: '"ñ".encode().hex(" ")',
  }),
  written({
    id: "by-chars",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "by-utf8",
    prompt: "A text's UTF-8 bytes are `e2 82 b9 31 30 30`. How many characters does it hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "e2 is 1110 0010: it starts 1110, so it begins a character of three bytes, e2 82 b9. The other three bytes are below 0x80, so each is an ASCII character of its own. That is 1 + 3 = 4 characters: ₹100.",
    hints: [
      "The first byte of a character says how many bytes it has.",
      "A byte that starts 10 continues a character rather than starting one.",
    ],
    check: 'len(bytes.fromhex("e282b9313030").decode())',
  }),
  written({
    id: "by-extra",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "by-utf8",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'words = ["tea", "chai", "café", "₹20"]\nprint([len(w.encode()) - len(w) for w in words])\n',
    },
    key: { kind: "output", expected: "[0, 0, 1, 2]" },
    explanation:
      "Each number is how many more bytes than characters a word has. tea and chai are ASCII, a byte a character. é takes two bytes, one more than its one character, and ₹ takes three, two more.",
    hints: ["len of a text counts characters; len of its bytes counts bytes.", "How many bytes do é and ₹ take?"],
  }),
  written({
    id: "by-write-hexdump",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "by-bytes",
    prompt:
      'A hex dump shows bytes eight to a line, each line starting with the offset of its first byte as four hex digits, then two spaces, then its bytes in hex separated by spaces. Define `hexdump(data)` that returns the list of lines for the bytes `data`. Then print each line of `hexdump(b"Hello, world!")`.',
    question: {
      kind: "code",
      fileName: "hexdump.py",
      starterCode: "def hexdump(data):\n    return []\n",
      tests: `def test_empty():
    expect_equal(hexdump(b""), [])


def test_one_line():
    expect_equal(hexdump(b"\\x00" * 8), ["0000  00 00 00 00 00 00 00 00"])
    expect_equal(hexdump(b"OK"), ["0000  4f 4b"])


def test_offsets():
    lines = hexdump(bytes(range(20)))
    expect_equal(len(lines), 3)
    expect_equal(lines[1], "0008  08 09 0a 0b 0c 0d 0e 0f")
    expect_equal(lines[2], "0010  10 11 12 13")


def test_program():
    expect_equal(output(), "0000  48 65 6c 6c 6f 2c 20 77\\n0008  6f 72 6c 64 21\\n")
`,
    },
    solution: `def hexdump(data):
    lines = []
    for start in range(0, len(data), 8):
        lines.append(f"{start:04x}  " + data[start:start + 8].hex(" "))
    return lines


for line in hexdump(b"Hello, world!"):
    print(line)
`,
    hints: [
      "Step through the offsets 0, 8, 16 and so on with range, and slice out eight bytes at each.",
      'f"{start:04x}" writes a number as four hex digits, and .hex(" ") writes bytes in hex.',
    ],
  }),
  written({
    id: "by-write-utf8",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 1,
    slot: "by-utf8",
    prompt:
      'Define `encode_char(cp)` that returns the UTF-8 bytes of the code point `cp`, from 0 to 0x10FFFF, built with shifts and masks from the table of bit patterns rather than with `.encode()`. Then print `encode_char(0xE9).hex(" ")` and `encode_char(0x20B9).hex(" ")` on one line.',
    question: {
      kind: "code",
      fileName: "encoding.py",
      starterCode: "def encode_char(cp):\n    return bytes([cp])\n",
      tests: `def test_ascii():
    expect_equal(encode_char(65), b"A")
    expect_equal(encode_char(0), b"\\x00")
    expect_equal(encode_char(127), b"\\x7f")


def test_two_bytes():
    expect_equal(encode_char(0x80), b"\\xc2\\x80")
    expect_equal(encode_char(0xE9), b"\\xc3\\xa9")
    expect_equal(encode_char(0x7FF), b"\\xdf\\xbf")


def test_three_and_four_bytes():
    expect_equal(encode_char(0x800), b"\\xe0\\xa0\\x80")
    expect_equal(encode_char(0xFFFF), b"\\xef\\xbf\\xbf")
    expect_equal(encode_char(0x10000), b"\\xf0\\x90\\x80\\x80")
    expect_equal(encode_char(0x1F600), b"\\xf0\\x9f\\x98\\x80")


def test_agrees_with_python():
    for cp in [33, 200, 0x3B1, 0x928, 0x65E5, 0x10FFFF]:
        expect_equal(encode_char(cp), chr(cp).encode())


def test_program():
    expect_equal(output(), "c3 a9 e2 82 b9\\n")
`,
    },
    solution: `def encode_char(cp):
    if cp < 0x80:
        return bytes([cp])
    if cp < 0x800:
        return bytes([0xC0 | (cp >> 6), 0x80 | (cp & 0x3F)])
    if cp < 0x10000:
        return bytes([0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)])
    return bytes([0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)])


print(encode_char(0xE9).hex(" "), encode_char(0x20B9).hex(" "))
`,
    hints: [
      "First decide how many bytes the code point needs from the ranges of the table.",
      "Each byte after the first is 0x80 | six bits of the code point; the first is 0xC0, 0xE0 or 0xF0 | the bits left at the top.",
    ],
  }),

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
    id: "bo-to-bytes",
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bo-order",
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
    slot: "bo-order",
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
    id: "bo-calcsize",
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-struct",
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
    concept: "sys.byte-order",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-struct",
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
    slot: "bo-order",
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
    id: "bo-header",
    concept: "sys.byte-order",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bo-struct",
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
    id: "bo-write-convert",
    concept: "sys.byte-order",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bo-order",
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
    id: "bo-write-record",
    concept: "sys.byte-order",
    mode: "reasoning",
    difficulty: 1,
    slot: "bo-struct",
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
];
