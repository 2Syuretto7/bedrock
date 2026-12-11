import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-bytes",
  title: "Bytes and text",
  dek: "Memory is a long row of bytes, each with an address, and everything a program keeps is laid out in them. Work with bytes in Python and read them in hex, then see how UTF-8 turns any text into one to four bytes a character, why a text's length in characters and in bytes differ, and what goes wrong when bytes are cut or decoded wrongly.",
  minutes: 50,
  teaches: [
    {
      id: "sys.bytes",
      title:
        "Bytes: values 0 to 255 at numbered addresses, written as two hex digits; Python's bytes, which cannot change, and bytearray, which can, both indexed as integers; and hex dumps",
    },
    {
      id: "sys.utf8",
      title:
        "UTF-8: every character a code point, encoded as one to four bytes, the first byte saying how many follow and each later byte starting 10; encode and decode, and lengths in characters and in bytes",
    },
  ],
  requires: ["sys.fixed-width", "sys.masks", "py.strings", "py.indexing", "num.hex", "py.lists"],
  revisits: ["py.bases", "py.slicing", "py.string-methods", "py.error-types", "py.for", "py.comprehensions"],
  links: [
    {
      type: "applies",
      from: "num.hex",
      to: "sys.bytes",
      note: "Two hex digits are exactly one byte, which is why memory, files and network traffic are shown in hex.",
    },
    {
      type: "applies",
      from: "sys.masks",
      to: "sys.utf8",
      note: "Encoding a code point as UTF-8 is packing fields: its bits are cut into groups of six with shifts and masks, and each group ORed into a byte after its marker bits.",
    },
    {
      type: "contrasts",
      from: "py.strings",
      to: "sys.utf8",
      note: "A Python str is a sequence of code points, each counted once by len; its UTF-8 bytes are what a file or a network sees, and there a character may take four.",
    },
  ],
  tries: [
    {
      id: "by-try-text",
      fileName: "text.py",
      code: 'for text in ["Hi", "café", "₹100", "日本"]:\n    data = text.encode()\n    print(text, len(text), len(data), data.hex(" "))\n\nprint(bytes([0xE2, 0x82, 0xB9]).decode())\nprint(b"caf\\xc3".decode(errors="replace"))\n',
    },
  ],
});
