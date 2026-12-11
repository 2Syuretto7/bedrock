import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Bytes and text, each served as written. */
export const questions = [
  // Bytes, bytearray and hex dumps.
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
    id: "by-write-hexdump",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "by-dump",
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
    id: "by-fromhex-len",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "by-bytes",
    prompt: 'What is `len(bytes.fromhex("de ad be ef 00"))`?',
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["10", "4", "14"],
    explanation:
      "Each pair of hex digits is one byte, and fromhex ignores the spaces between them: de, ad, be, ef and 00 are 5 bytes. 10 is the number of hex digits.",
    hints: ["How many hex digits make one byte?", "The spaces are ignored."],
    check: 'len(bytes.fromhex("de ad be ef 00"))',
  }),
  written({
    id: "by-immutable",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "by-bytes",
    prompt: "This program stops with an error. What is the error's name?",
    question: { kind: "word", code: 'data = b"cat"\ndata[0] = 98\nprint(data)\n' },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["ValueError", "IndexError", "AttributeError"],
    explanation:
      "bytes cannot be changed once made, like a str or a tuple, so assigning to one of its elements raises TypeError. A bytearray, which can be changed, would accept it and print bytearray(b'bat').",
    hints: ["Can a bytes object be changed?", "Which error does assigning to an element of a str raise?"],
    run: "error",
  }),
  written({
    id: "by-range-error",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "by-bytes",
    prompt: "This program stops with an error. What is the error's name?",
    question: { kind: "word", code: 'buf = bytearray(b"ab")\nbuf.append(256)\nprint(buf)\n' },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["TypeError", "OverflowError", "IndexError"],
    explanation:
      "A byte holds 0 to 255, and 256 needs nine bits. The type of the value is right, an int, but the value is not, so append raises ValueError: byte must be in range(0, 256).",
    hints: ["What is the largest value a byte holds?", "Is the problem the type of 256, or its value?"],
    run: "error",
  }),
  written({
    id: "by-repr",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "by-bytes",
    prompt: "What does this program print?",
    question: { kind: "output", code: "data = bytes([65, 10, 255, 32])\nprint(data, len(data))\n" },
    key: { kind: "output", expected: "b'A\\n\\xff ' 4" },
    explanation:
      "Python shows each byte as its character when it is printable ASCII, so 65 is A and 32 a space. 10 is a newline, shown as \\n, and 255 has no ASCII character, so it is shown as \\xff. There are four bytes, whatever the escapes look like.",
    hints: ["65 is A and 32 is a space.", "How does Python show a newline byte, and one above 127?"],
  }),
  written({
    id: "by-hex-digits",
    concept: "sys.bytes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "by-dump",
    prompt: "A file is 1 KiB, 1024 bytes. How many hex digits does a hex dump of it show, not counting the offsets?",
    question: { kind: "number" },
    key: { kind: "number", value: 2048 },
    wrong: ["1024", "4096", "8192"],
    explanation:
      "Each byte is 8 bits and each hex digit 4, so a byte is two hex digits: 1024 bytes are 2048 hex digits. 8192 is the number of bits.",
    hints: ["How many bits does one hex digit stand for?", "How many hex digits make a byte?"],
    check: "len(bytes(1024).hex())",
  }),
  written({
    id: "by-dump-offset",
    concept: "sys.bytes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "by-dump",
    prompt:
      "A hex dump shows 16 bytes a line, each line starting with the offset of its first byte in hex. One line starts `000001a0`. What is the offset, in decimal, of the last byte on that line?",
    question: { kind: "number" },
    key: { kind: "number", value: 431 },
    explanation:
      "0x1a0 is 1 × 256 + 10 × 16 = 416, the offset of the line's first byte. Sixteen bytes run from 416 to 416 + 15 = 431.",
    hints: ["Turn 0x1a0 into decimal.", "The last of sixteen bytes is 15 after the first."],
    check: "0x1a0 + 15",
  }),

  // UTF-8.
  written({
    id: "by-utf8-count",
    concept: "sys.utf8",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "u8-encode",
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
    id: "by-count-bytes",
    concept: "sys.utf8",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "u8-encode",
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
    concept: "sys.utf8",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "u8-encode",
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
    id: "by-write-utf8",
    concept: "sys.utf8",
    mode: "reasoning",
    difficulty: 1,
    slot: "u8-encode",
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
  written({
    id: "by-len",
    concept: "sys.utf8",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "u8-decode",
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
    id: "by-decode-error",
    concept: "sys.utf8",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "u8-decode",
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
    id: "by-chars",
    concept: "sys.utf8",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "u8-decode",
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
    concept: "sys.utf8",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "u8-decode",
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
    id: "u8-lead",
    concept: "sys.utf8",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "u8-encode",
    prompt:
      "A character's first byte in UTF-8 is `1110 0010`. How many bytes does the character take, this one included?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "1"],
    explanation:
      "A first byte starts with as many 1s as the character has bytes, then a 0. 1110 has three 1s, so the character takes three bytes: this one and two continuation bytes, each starting 10.",
    hints: ["Count the 1s before the first 0.", "Continuation bytes start 10."],
    check: "len(bytes.fromhex('e2 82 b9').decode().encode())",
  }),
  written({
    id: "u8-start-byte",
    concept: "sys.utf8",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "u8-decode",
    prompt: "Which of these bytes can never be the first byte of a character in UTF-8?",
    question: { kind: "choice", options: ["`9f`", "`41`", "`e2`", "`c3`"] },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "0x9f is 1001 1111: it starts 10, which marks a continuation byte, so it only ever follows a first byte. 0x41 is A, an ASCII character of its own; 0xe2 starts 1110, the first of three bytes; 0xc3 starts 110, the first of two.",
    hints: ["Write each byte's top bits in binary.", "Which pattern do continuation bytes start with?"],
  }),
];
