import "server-only";
import { written } from "@/engine/learn/items";

const fenced = (code: string, lang = "") => "```" + lang + "\n" + code.replace(/\n$/, "") + "\n```";

/** The questions written for Virtual memory, each served as written. */
export const questions = [
  // The address space.
  written({
    id: "as-null",
    concept: "sys.address-space",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "as-regions",
    prompt:
      "Linux maps nothing at the lowest addresses of a process. Which error stops a C program that reads through a NULL pointer?",
    question: { kind: "word" },
    key: { kind: "word", expected: "segmentation fault", accept: ["segfault", "SIGSEGV", "a segmentation fault"] },
    wrong: ["bus error", "page fault", "stack overflow"],
    explanation:
      "Address 0 is in no region, so the page table has no entry for its page. The processor raises a page fault, the kernel finds nothing to map there, and it sends the process SIGSEGV: a segmentation fault.",
    hints: ["No region holds address 0.", "The kernel's answer to an access outside every region is a signal."],
  }),
  written({
    id: "as-code",
    concept: "sys.address-space",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "as-regions",
    prompt:
      "A process's maps list one region of its program's file as `r-xp`: it may be read and run, but not written. What is kept there: code, data, heap or stack?",
    question: { kind: "word" },
    key: { kind: "word", expected: "code", accept: ["text", "machine code", "the code"] },
    wrong: ["data", "heap", "stack"],
    explanation:
      "Only code needs to be run, the x, and nothing should ever change it, so the program's machine code, its text section, is mapped r-x. Data, the heap and the stack are rw-.",
    hints: ["What does x allow?", "Which of the four is run as instructions?"],
  }),
  written({
    id: "as-static-local",
    concept: "sys.address-space",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "as-regions",
    prompt:
      "Inside a C function, `static int calls = 0;` keeps its value from one call to the next. In which region is `calls`: stack, heap, data or code?",
    question: { kind: "word" },
    key: { kind: "word", expected: "data", accept: ["bss", "the data region", "data region"] },
    wrong: ["stack", "heap", "code"],
    explanation:
      "A static variable lives as long as the program, so it cannot be in a frame, which goes when its call returns. It is kept with the globals in the data region; starting at zero, it is in the part called bss.",
    hints: ["A frame goes when its call returns.", "It lasts as long as a global does."],
  }),
  written({
    id: "as-aslr",
    concept: "sys.address-space",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "as-maps",
    prompt:
      "Each time a program runs, Linux places its stack, heap, libraries and code at different random addresses, so an attacker cannot know where anything is. What is this called?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "ASLR",
      accept: ["address space layout randomisation", "address space layout randomization"],
    },
    wrong: ["virtual memory", "paging", "swapping"],
    explanation:
      "Address space layout randomisation, ASLR, moves each region by a random number of pages every run. An attack that needs to jump to a known address in libc or on the stack then has to guess it.",
    hints: ["It randomises the layout of the address space.", "It is usually written as four letters."],
  }),
  written({
    id: "as-maps-file",
    concept: "sys.address-space",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "as-maps",
    prompt:
      "Which file does a process read to list its own regions, each with its addresses, its permissions and what it maps?",
    question: { kind: "word" },
    key: { kind: "word", expected: "/proc/self/maps", accept: ["proc/self/maps"] },
    wrong: ["/proc/self/status", "/etc/maps", "/dev/mem"],
    explanation:
      "/proc is not on any disk: the kernel makes up its files when they are read. /proc/<pid>/maps lists a process's regions, and /proc/self always means the process reading it.",
    hints: ["The kernel's files about processes are under /proc.", "self names the process reading it."],
  }),
  written({
    id: "as-output",
    concept: "sys.address-space",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "as-maps",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: 'line = "7ffd1c3e0000-7ffd1c401000 rw-p 00000000 00:00 0 [stack]"\nspan, perms = line.split()[:2]\nstart, end = [int(x, 16) for x in span.split("-")]\nprint((end - start) // 1024, "w" in perms)\n',
    },
    key: { kind: "output", expected: "132 True" },
    wrong: ["135168 True", "132 False", "33 True"],
    explanation:
      "The region runs from 0x7ffd1c3e0000 to 0x7ffd1c401000, which is 0x21000 = 135168 bytes, and 135168 // 1024 is 132 KiB. Its permissions, rw-p, include w, so the stack can be written.",
    hints: ["Subtract the start from the end: 0x21000.", "0x21000 is 33 pages of 4096 bytes."],
  }),
  written({
    id: "as-size",
    concept: "sys.address-space",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "as-maps",
    prompt: `A process's maps include this line. How many 4096-byte pages does the heap span?\n\n${fenced("5581e3c00000-5581e3c21000 rw-p 00000000 00:00 0                          [heap]")}`,
    question: { kind: "number" },
    key: { kind: "number", value: 33 },
    explanation:
      "The end less the start is 0x21000 bytes. 4096 is 0x1000, so the region is 0x21 pages: 33. In hex, the last three digits are the offset in a page, and the rest count pages.",
    hints: ["Subtract the start from the end, in hex.", "A page is 0x1000 bytes."],
    check: "(0x5581e3c21000 - 0x5581e3c00000) // 4096",
  }),
  written({
    id: "as-two",
    concept: "sys.address-space",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "as-regions",
    prompt:
      "Two processes run the same program at once, with ASLR turned off, so each finds its global `int counter = 0;` at the same address, 0x555555558010. Process A sets its `counter` to 5. Then process B prints the int at 0x555555558010. What does it print?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Each process has an address space of its own: the same virtual address in A and in B is mapped by each one's page table to a different frame of real memory. A's write changed A's counter alone, so B still reads 0.",
    hints: ["Is an address the same place in real memory for every process?", "Each process has its own page table."],
    check: "0",
  }),
  written({
    id: "as-write-region",
    concept: "sys.address-space",
    mode: "reasoning",
    difficulty: 1,
    slot: "as-maps",
    prompt:
      "Each line of a maps file starts with a region's start and end in hex, joined by `-`, then its permissions, and may end with a name. Define `region_of(maps, address)`, which returns the last word of the line whose region holds `address` (the start is in the region, the end is not), or `None` if no region holds it. Then print `region_of(MAPS, 0x7ffd3b700c9c)` and `region_of(MAPS, 0)`.",
    question: {
      kind: "code",
      fileName: "regions.py",
      starterCode:
        'MAPS = """5561a4c3e000-5561a4c3f000 r-xp 00001000 fe:00 713 /usr/bin/counter\n5561c2a1d000-5561c2a3e000 rw-p 00000000 00:00 0 [heap]\n7ffd3b6e1000-7ffd3b702000 rw-p 00000000 00:00 0 [stack]"""\n\n\ndef region_of(maps, address):\n    return None\n',
      tests: `def test_heap():
    expect_equal(region_of(MAPS, 0x5561c2a1d2a0), "[heap]")


def test_ends():
    expect_equal(region_of(MAPS, 0x5561a4c3e000), "/usr/bin/counter")
    expect_equal(region_of(MAPS, 0x5561a4c3f000), None)


def test_between():
    expect_equal(region_of(MAPS, 0x6000000000), None)


def test_program():
    expect_equal(output(), "[stack]\\nNone\\n")
`,
    },
    solution: `MAPS = """5561a4c3e000-5561a4c3f000 r-xp 00001000 fe:00 713 /usr/bin/counter
5561c2a1d000-5561c2a3e000 rw-p 00000000 00:00 0 [heap]
7ffd3b6e1000-7ffd3b702000 rw-p 00000000 00:00 0 [stack]"""


def region_of(maps, address):
    for line in maps.splitlines():
        words = line.split()
        start, end = [int(x, 16) for x in words[0].split("-")]
        if start <= address < end:
            return words[-1]
    return None


print(region_of(MAPS, 0x7ffd3b700c9c))
print(region_of(MAPS, 0))
`,
    hints: ["Split each line into words; the first word splits again at the dash.", "int(text, 16) reads hex."],
  }),

  // Pages.
  written({
    id: "vm-page-size",
    concept: "sys.virtual-memory",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "vm-pages",
    prompt: "How many bytes are in a page on x86-64 Linux, as `getconf PAGESIZE` prints?",
    question: { kind: "number" },
    key: { kind: "number", value: 4096 },
    wrong: ["1024", "512", "65536"],
    explanation:
      "A page is 4096 bytes, 2¹² or 0x1000, so the last three hex digits of an address are its offset within its page.",
    hints: ["It is a power of two: 4 KiB.", "In hex it is 0x1000."],
    check: "2 ** 12",
  }),
  written({
    id: "vm-offset-bits",
    concept: "sys.virtual-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "vm-pages",
    prompt:
      "With pages of 4096 bytes, how many of an address's lowest bits give its offset within its page, left unchanged by translation?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["3", "10", "16"],
    explanation:
      "4096 is 2¹², so an offset from 0 to 4095 takes 12 bits: three hex digits. The bits above them are the page number, which the page table replaces with a frame number.",
    hints: ["4096 is 2 to what power?", "Three hex digits, each four bits."],
    check: "(4096 - 1).bit_length()",
  }),
  written({
    id: "vm-mmu",
    concept: "sys.virtual-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "vm-pages",
    prompt:
      "Which part of the processor translates every virtual address a program uses into a physical one, by the page table?",
    question: { kind: "word" },
    key: { kind: "word", expected: "MMU", accept: ["memory management unit", "the MMU"] },
    wrong: ["TLB", "kernel", "linker"],
    explanation:
      "The memory management unit, the MMU, translates each address in hardware, on every access. The kernel only writes the page tables it reads, and handles the faults it raises; the TLB is the MMU's cache.",
    hints: ["It is hardware, in the processor.", "Its name says it manages memory."],
  }),
  written({
    id: "vm-tlb",
    concept: "sys.virtual-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "vm-pages",
    prompt:
      "Which small cache in the processor keeps recent translations of virtual pages to frames, so that most accesses need not read the page table?",
    question: { kind: "word" },
    key: { kind: "word", expected: "TLB", accept: ["translation lookaside buffer"] },
    wrong: ["page table", "MMU", "L1 cache"],
    explanation:
      "The translation lookaside buffer, the TLB, holds a few thousand recent page-to-frame translations. A hit costs nothing; a miss makes the processor walk the page table in memory, which is why code that jumps about memory runs slowly.",
    hints: ["It caches translations, not data.", "Three letters."],
  }),
  written({
    id: "vm-output",
    concept: "sys.virtual-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vm-pages",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: "PAGE = 4096\ntable = {2: 7, 3: 1, 5: 4}\naddress = 3 * PAGE + 100\npage, offset = divmod(address, PAGE)\nprint(page, table[page] * PAGE + offset)\n",
    },
    key: { kind: "output", expected: "3 4196" },
    wrong: ["3 12388", "3 100", "1 4196"],
    explanation:
      "The address is in page 3, 100 bytes in. The table maps page 3 to frame 1, so the physical address is frame 1's start, 4096, plus the same offset: 4196.",
    hints: ["divmod gives the page and the offset.", "The offset is kept; only the page is replaced."],
  }),
  written({
    id: "vm-fault",
    concept: "sys.virtual-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "vm-faults",
    prompt:
      "What does the processor raise when an access needs a page that its page table entry marks as not in memory, handing control to the kernel?",
    question: { kind: "word" },
    key: { kind: "word", expected: "page fault", accept: ["a page fault"] },
    wrong: ["segmentation fault", "TLB miss", "bus error"],
    explanation:
      "A page fault stops the access and runs the kernel. If the page belongs to a region, the kernel brings it into a frame and runs the access again; only if it does not, or the access is not allowed, does the kernel send a segmentation fault.",
    hints: ["It is about a page.", "It is not yet an error: the kernel may fix it."],
  }),
  written({
    id: "vm-mmap",
    concept: "sys.virtual-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "vm-faults",
    prompt:
      "Which system call adds a region to a process's address space, holding a file's bytes or fresh zeroed memory, its pages brought in only when touched?",
    question: { kind: "word" },
    key: { kind: "word", expected: "mmap" },
    wrong: ["malloc", "brk", "read"],
    explanation:
      "mmap maps a file, or anonymous zeroed memory, into the address space. Nothing is read when it returns: each page is brought in by a page fault the first time it is touched. malloc itself calls mmap for a large block.",
    hints: ["It maps memory.", "malloc is a library function that calls it for large blocks."],
  }),
  written({
    id: "vm-lazy",
    concept: "sys.virtual-memory",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "vm-faults",
    prompt: `On Linux, this program runs without trouble on a computer with 2 GiB of memory. After its loop, how many of the block's 4096-byte pages are in memory?\n\n${fenced("char *p = malloc(1 << 30);  /* 1 GiB */\nfor (long i = 0; i < 8 * 1024 * 1024; i += 4096) {\n    p[i] = 1;\n}", "c")}`,
    question: { kind: "number" },
    key: { kind: "number", value: 2048 },
    explanation:
      "malloc of 1 GiB only maps a region; no frame is given to a page until it is touched. The loop touches one byte in each page of the first 8 MiB, 8 × 1024 × 1024 / 4096 = 2048 pages, each brought in by its own page fault. The rest of the block takes no memory at all.",
    hints: ["Which pages has the program touched?", "Divide 8 MiB by the page size."],
    check: "(8 * 1024 * 1024) // 4096",
  }),
  written({
    id: "vm-translate",
    concept: "sys.virtual-memory",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "vm-pages",
    prompt:
      "With 4096-byte pages, a page table maps page 0x12 to frame 0x7a and page 0x13 to frame 0x3c. What physical address does the virtual address 0x13abc become? Answer in hex.",
    question: { kind: "word" },
    key: { kind: "word", expected: "0x3cabc", accept: ["3cabc"] },
    explanation:
      "The last three hex digits, abc, are the offset, and the rest, 0x13, is the page. Page 0x13 is in frame 0x3c, so the physical address is the frame and the same offset: 0x3cabc.",
    hints: ["Split off the last three hex digits.", "Replace the page number with its frame."],
    check: "hex(({0x12: 0x7a, 0x13: 0x3c}[0x13abc >> 12] << 12) | (0x13abc & 0xfff))",
  }),
  written({
    id: "vm-shared",
    concept: "sys.virtual-memory",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vm-faults",
    prompt:
      "Twenty processes each run Python, and each maps the same 4 MiB of libpython's code, `r-xp`. How many MiB of real memory does that code take between them?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The code is the same file and never written, so the kernel maps every process's pages of it to the same frames. Twenty page tables point at one copy: 4 MiB, not 80.",
    hints: ["Can any process change those pages?", "Page tables of different processes may point at the same frame."],
    check: "4",
  }),
  written({
    id: "vm-write-touched",
    concept: "sys.virtual-memory",
    mode: "reasoning",
    difficulty: 1,
    slot: "vm-faults",
    prompt:
      "A program makes accesses, each `(address, size)`: it reads or writes `size` bytes from `address` on. Define `pages_touched(accesses)`, which returns how many different 4096-byte pages they touch between them; an access may run over the end of one page into the next. Then print `pages_touched([(4000, 200), (8190, 4), (100, 8), (12288, 1)])`.",
    question: {
      kind: "code",
      fileName: "touched.py",
      starterCode: "def pages_touched(accesses):\n    return 0\n",
      tests: `def test_none():
    expect_equal(pages_touched([]), 0)


def test_same_page():
    expect_equal(pages_touched([(0, 4), (4092, 4), (100, 1)]), 1)


def test_across():
    expect_equal(pages_touched([(4095, 2)]), 2)
    expect_equal(pages_touched([(0, 8192)]), 2)
    expect_equal(pages_touched([(0, 8193)]), 3)


def test_program():
    expect_equal(output(), "4\\n")
`,
    },
    solution: `def pages_touched(accesses):
    pages = set()
    for address, size in accesses:
        first = address // 4096
        last = (address + size - 1) // 4096
        pages.update(range(first, last + 1))
    return len(pages)


print(pages_touched([(4000, 200), (8190, 4), (100, 8), (12288, 1)]))
`,
    hints: [
      "The first byte is at address and the last at address + size - 1.",
      "Collect the pages of every byte range in a set.",
    ],
  }),
];
