import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-binary-formats",
  title: "Byte order and binary formats",
  dek: "A number wider than a byte is spread over several addresses, and there are two orders to put its bytes in. Lay integers out lowest byte first or highest byte first, read them back with int.from_bytes, and then read and write whole binary records, headers and files field by field with struct.",
  minutes: 50,
  teaches: [
    {
      id: "sys.byte-order",
      title:
        "Byte order: an integer wider than a byte stored lowest byte first (little-endian) or highest byte first (big-endian), with int.to_bytes and int.from_bytes, signed or not",
    },
    {
      id: "sys.binary-formats",
      title:
        "Binary formats: records of fields of fixed width packed and unpacked with struct and its format codes, magic numbers, headers that give counts and lengths, and offsets into the bytes",
    },
  ],
  requires: ["sys.bytes", "sys.utf8", "sys.fixed-width", "sys.masks", "py.tuples", "py.files-read"],
  revisits: ["num.hex", "py.json", "py.try-except", "py.files-write", "py.slicing", "sys.overflow"],
  links: [
    {
      type: "applies",
      from: "sys.fixed-width",
      to: "sys.byte-order",
      note: "An integer of 16, 32 or 64 bits is two, four or eight bytes in memory, and a negative one's bytes are its two's complement pattern.",
    },
    {
      type: "contrasts",
      from: "py.json",
      to: "sys.binary-formats",
      note: "JSON writes a number as its decimal digits, readable anywhere at the cost of space; a binary format writes its bytes, compact and fast, but only readable by a program that knows their width and their order.",
    },
    {
      type: "applies",
      from: "sys.byte-order",
      to: "sys.binary-formats",
      note: "Every field of more than one byte in a binary format is read in the format's byte order, which is why a struct format starts by naming it.",
    },
  ],
  tries: [
    {
      id: "bf-try-struct",
      fileName: "packed.py",
      code: 'import struct\n\ndata = struct.pack("<HIh", 7, 100000, -2)\nprint(len(data), data.hex(" "))\nprint(struct.unpack("<HIh", data))\nprint(int.from_bytes(data[2:6], "little"), struct.unpack(">HIh", data))\n',
    },
  ],
});
