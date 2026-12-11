import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "sys-virtual-memory",
  title: "Virtual memory",
  dek: "Every process sees the same vast range of addresses, all its own, though the computer has far less memory and runs hundreds of processes. Learn what a process's address space holds, region by region, and how the processor and the kernel turn each address into real memory a page at a time, bringing pages in only when they are touched.",
  minutes: 50,
  teaches: [
    {
      id: "sys.address-space",
      title:
        "A process's address space: regions of whole pages, each with its permissions, from the program's code (r-x) and read-only data, through its data and bss (rw-) and the heap growing upwards, to shared libraries and other mappings and the stack near the top growing down; nothing at address 0; /proc/<pid>/maps; every process with an address space of its own, placed at random each run by ASLR; and a segmentation fault for an access outside every region or against its permissions",
    },
    {
      id: "sys.virtual-memory",
      title:
        "Virtual memory: 4096-byte pages mapped by each process's page table to frames of real memory, the address split into a page number and an offset that translation keeps; the MMU translating every access and the TLB caching translations; page faults, after which the kernel brings a page in (zeroed, from a file or from swap) or sends SIGSEGV; memory given only when touched; and mmap, which maps files and fresh memory, with shared libraries' code in one set of frames for every process",
    },
  ],
  requires: ["sys.stack", "sys.heap", "sys.pointers", "sys.linking", "sys.masks"],
  revisits: ["sys.memory-bugs", "sys.sanitisers", "sys.compilation", "sys.bitwise", "sys.fixed-width", "py.dicts"],
  links: [
    {
      type: "applies",
      from: "sys.masks",
      to: "sys.virtual-memory",
      note: "An address splits into its page number, address >> 12, and its offset within the page, address & 0xfff, the low twelve bits picked out by a mask.",
    },
    {
      type: "applies",
      from: "sys.linking",
      to: "sys.virtual-memory",
      note: "A shared library is mapped into every process that links it, and its code, never written, is one set of frames that every page table points at.",
    },
    {
      type: "contrasts",
      from: "sys.memory-bugs",
      to: "sys.address-space",
      note: "The page table guards regions, not blocks: an access outside every region is a segmentation fault at once, but an overflow into the next block of the heap stays inside a region and goes unnoticed.",
    },
  ],
  tries: [
    {
      id: "vm-try-split",
      fileName: "split.py",
      code: 'PAGE = 4096\n\nfor address in [0x0, 0xFFF, 0x1000, 0x55D41CD42A0, 0x7FFCFE5B0C9C]:\n    page, offset = address >> 12, address & 0xFFF\n    print(f"{address:#16x}  page {page:#x}  offset {offset:#05x}", divmod(address, PAGE) == (page, offset))\n',
    },
  ],
});
