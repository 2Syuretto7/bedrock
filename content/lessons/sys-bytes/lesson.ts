import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-bytes",
  title: "Bytes, text and byte order",
  dek: "Memory is a long row of bytes, each with an address, and everything a program keeps is laid out in them. Work with bytes in Python, see how UTF-8 turns text into one to four bytes a character, and lay integers wider than a byte out in either order, reading the fields of a binary file with struct.",
  minutes: 50,
  teaches: [
    {
      id: "sys.bytes",
      title:
        "Bytes: values 0 to 255 at numbered addresses; Python's bytes and bytearray, indexed as integers and written in hex; text encoded as UTF-8, one to four bytes a character, the first saying how many follow, so a text's length in characters and in bytes can differ",
    },
    {
      id: "sys.byte-order",
      title:
        "Byte order: an integer wider than a byte stored lowest byte first (little-endian) or highest byte first (big-endian); int.to_bytes and int.from_bytes, and struct.pack and struct.unpack with their format codes, for reading and writing the fields of binary data",
    },
  ],
  requires: ["sys.bitwise", "sys.fixed-width", "py.strings", "py.indexing", "py.files-read", "py.lists"],
  revisits: ["num.hex", "py.bases", "py.slicing", "py.tuples", "py.json", "py.try-except", "py.files-write"],
  links: [
    {
      type: "applies",
      from: "num.hex",
      to: "sys.bytes",
      note: "Two hex digits are exactly one byte, which is why memory, files and network traffic are shown in hex.",
    },
    {
      type: "contrasts",
      from: "py.json",
      to: "sys.byte-order",
      note: "JSON writes a number as its decimal digits, readable anywhere at the cost of space; a binary format writes its bytes, compact and fast, but only readable by a program that knows their width and their order.",
    },
    {
      type: "applies",
      from: "sys.fixed-width",
      to: "sys.byte-order",
      note: "An integer of 16, 32 or 64 bits is two, four or eight bytes in memory, and a negative one's bytes are its two's complement pattern.",
    },
  ],
  tries: [
    {
      id: "by-try-struct",
      fileName: "packed.py",
      code: 'import struct\n\ndata = struct.pack("<HIf", 7, 100000, 0.5)\nprint(len(data), data.hex(" "))\nprint(struct.unpack("<HIf", data))\nprint(int.from_bytes(data[2:6], "little"))\n',
    },
  ],
});
