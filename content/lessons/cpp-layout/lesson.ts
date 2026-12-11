import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "cpp-layout",
  title: "Data layout",
  dek: "Summing a million ints in a vector and summing them in a linked list are both O(n), and the vector is ten or more times faster. Memory reaches the processor 64 bytes at a time, and a program fast on paper can spend most of its time waiting for it. Learn how caches and cache lines decide the speed of a loop, and how to lay data out by column so that every byte fetched is used.",
  minutes: 50,
  teaches: [
    {
      id: "cpp.contiguous",
      title:
        "Contiguous memory and cache lines: the memory hierarchy, from registers and the L1 cache, a nanosecond away, to main memory, a hundred; the cache line of 64 bytes, fetched whole; spatial and temporal locality; the prefetcher, which streams a sequential walk in ahead of the loop; strides, where a step of a line or more wastes all but one value of each line fetched; row-major arrays and the order of nested loops; and why a vector beats a linked list, whose nodes lie scattered on the heap",
    },
    {
      id: "cpp.aos-soa",
      title:
        "Arrays of structs against structs of arrays: an array of structs keeps each record's fields together, best when a loop uses all of a record at once; a struct of arrays keeps each field in an array of its own, best when a loop reads a few fields of many records, since every byte fetched is then used and the values sit ready for SIMD; padding, which an array of structs repeats in every record and ordering fields largest first shrinks; splitting hot fields from cold ones; and columnar data in NumPy, Arrow and data frames",
    },
  ],
  requires: ["cpp.std-types", "cpp.stl", "cpp.templates"],
  revisits: ["sys.alignment", "sys.structs", "sys.c-arrays", "sys.pointer-arithmetic", "ds.linked-lists", "ds.big-o"],
  links: [
    {
      type: "contrasts",
      from: "ds.big-o",
      to: "cpp.contiguous",
      note: "Big O counts steps as if every memory access cost the same. A cache miss costs a hundred times a hit, so two loops of one order can differ tenfold in speed by their access pattern alone.",
    },
    {
      type: "applies",
      from: "sys.alignment",
      to: "cpp.aos-soa",
      note: "Padding that alignment puts inside a struct is paid again in every element of an array of them, and fetched with every cache line; a struct of arrays has none.",
    },
    {
      type: "applies",
      from: "cpp.contiguous",
      to: "cpp.aos-soa",
      note: "Choosing between an array of structs and a struct of arrays is choosing which bytes share a cache line, so that the bytes a loop reads come in together.",
    },
  ],
  tries: [
    {
      id: "cl-try-columns",
      fileName: "columns.py",
      code: 'import struct\n\nrows = [(1.5, 2.0, 7), (0.5, 4.0, 3), (2.5, 1.0, 9)]\n\n# An array of structs: each record\'s fields side by side.\naos = b"".join(struct.pack("<ffi", *r) for r in rows)\n\n# A struct of arrays: each field\'s values side by side.\nxs, ys, ids = zip(*rows)\nsoa = struct.pack("<3f", *xs) + struct.pack("<3f", *ys) + struct.pack("<3i", *ids)\n\nprint(len(aos), len(soa))\nprint(struct.unpack_from("<3f", soa, 0))\nprint([struct.unpack_from("<f", aos, 12 * i)[0] for i in range(3)])\n',
    },
  ],
});
