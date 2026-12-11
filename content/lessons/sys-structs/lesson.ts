import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-structs",
  title: "Structs and memory layout",
  dek: "A struct keeps several values together as one: a point, a record, a node of a list. Read C that declares structs, copies them, and reaches them through pointers with ->, then work out exactly where each field sits, and why the compiler leaves gaps between them.",
  minutes: 50,
  teaches: [
    {
      id: "sys.structs",
      title:
        "Structs: fields of several types side by side in the order they are declared, reached with p.x; assigning or passing a struct copies all of it; a pointer to a struct reaches its fields with q->x, which is (*q).x; and structs that point to one another, such as the nodes of a linked list",
    },
    {
      id: "sys.alignment",
      title:
        "Alignment and padding: each type aligned to a multiple of its size on 64-bit Linux; padding before a field to align it, and at the end so that every element of an array stays aligned; the size of a struct worked out from its fields; and fields ordered largest alignment first, which needs no padding between them",
    },
  ],
  requires: [
    "sys.pointers",
    "sys.pointer-arithmetic",
    "sys.c-basics",
    "sys.c-arrays",
    "sys.binary-formats",
    "py.classes",
    "num.divisibility",
  ],
  revisits: ["sys.byte-order", "sys.bytes", "py.dataclasses", "py.tuples", "py.dicts", "sys.fixed-width"],
  links: [
    {
      type: "contrasts",
      from: "py.dataclasses",
      to: "sys.structs",
      note: "A dataclass's fields are found by name as the program runs, each holding a reference to an object elsewhere; a struct's fields are bytes at fixed offsets inside it, and the compiler turns p.y into an address before the program runs.",
    },
    {
      type: "contrasts",
      from: "sys.binary-formats",
      to: "sys.alignment",
      note: "A struct format that starts with < or > packs its fields with no gaps; C, and struct's native @ mode, leave padding so that each field is aligned.",
    },
    {
      type: "applies",
      from: "num.divisibility",
      to: "sys.alignment",
      note: "An aligned offset is a multiple of the alignment, and rounding n up to the next multiple of a is (n + a − 1) // a × a.",
    },
    {
      type: "applies",
      from: "sys.structs",
      to: "sys.alignment",
      note: "Where each field of a struct goes, and so how large the struct is, follows from the fields' alignments and their order.",
    },
  ],
  tries: [
    {
      id: "st-try-padding",
      fileName: "c_layout.py",
      code: 'import struct\n\n# struct item { char tag; int count; }; as C lays it out on 64-bit Linux:\n# tag at 0, three bytes of padding, count at 4, 8 bytes in all.\nC_ITEM = "<c3xi"\nprint(struct.calcsize(C_ITEM), struct.calcsize("<ci"))\n\nitems = struct.pack(C_ITEM, b"a", 7) + struct.pack(C_ITEM, b"b", 300)\nprint(items.hex(" "))\nprint(struct.unpack_from(C_ITEM, items, 8))\n',
    },
  ],
});
