import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Computer systems: six programs, each marked by its
 * tests, as the module's code questions are: tools for bits and integers
 * of fixed width, a binary file of scores written and read with struct, an
 * allocator that hands out and takes back blocks of a heap, the processes,
 * calls and permissions of a small Linux machine, a struct's layout and an
 * address translated through a page table, and the steps that build and
 * start a program.
 */
export const software3: CapstoneSpec = {
  id: "software-3",
  kind: "mini",
  title: "Bits, a binary file, an allocator, memory and a small Linux machine",
  module: "software-3",
  closes: [
    "sys.bitwise",
    "sys.masks",
    "sys.fixed-width",
    "sys.overflow",
    "sys.bytes",
    "sys.utf8",
    "sys.byte-order",
    "sys.binary-formats",
    "sys.c-basics",
    "sys.c-arrays",
    "sys.pointers",
    "sys.pointer-arithmetic",
    "sys.structs",
    "sys.alignment",
    "sys.stack",
    "sys.heap",
    "sys.memory-bugs",
    "sys.sanitisers",
    "sys.compilation",
    "sys.linking",
    "sys.address-space",
    "sys.virtual-memory",
    "sys.processes",
    "sys.signals",
    "sys.files",
    "sys.syscalls",
    "sys.permissions",
    "sys.environment",
    "sys.process-tools",
  ],
  minutes: 170,
  dek: "Write the bit tricks fixed-width hardware does, a binary file format read and written byte for byte, a heap allocator that catches double frees and stray pointers, a struct laid out and an address translated as the hardware does, and the tools that build, find, run and watch a machine's programs.",
  brief: [
    "This mini-capstone closes the Computer systems module. It asks you to write, unaided, six Python programs that model what the module taught: bits and integers of fixed width, bytes, UTF-8 and byte order, C's memory with its pointers, structs, stack and heap, virtual memory, building programs, and Linux's processes, files and permissions.",
    "There are six parts:",
    [
      "1. **Bits.** Two's complement, wrapping addition, counting and rotating bits, and colours packed into 16 bits.",
      "2. **A binary file.** A file of scores, with a header and records of varying length, written and read with `struct`, and UTF-8 counted without decoding.",
      "3. **An allocator.** A heap in a `bytearray`, with first-fit allocation, freeing that joins neighbouring free blocks, and loads and stores that refuse to touch memory not handed out.",
      "4. **Processes, calls and files.** A process's descendants, the status a shell shows, how deep a trace of calls goes, and permissions as letters and under a umask.",
      "5. **Memory.** A C struct laid out with its padding, an address found in a process's regions and translated through a page table, and a bad access named as AddressSanitizer names it.",
      "6. **Building and running.** Header files pasted in, object files linked, a command found on PATH, a buffered writer's system calls counted, and zombies found in what ps prints.",
    ].join("\n"),
    "Set aside about two hours and fifty minutes. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "bits",
      title: "Bits",
      prompt: [
        "Define five functions that do what fixed-width hardware does, working with the bitwise operators `&`, `|`, `^`, `~`, `<<` and `>>`. Do not turn numbers into strings with `bin`, `format` or f-strings.",
        "`to_signed(u, n)` reads an `n`-bit pattern `u`, from 0 to 2ⁿ − 1, as a two's complement integer.",
        "`wrap_add(a, b, n)` adds two signed `n`-bit integers as `n`-bit hardware does: the true sum modulo 2ⁿ, read as two's complement.",
        "`popcount(x)` returns how many bits of the whole number `x`, 0 or more, are 1.",
        "`rotate_left(x, k, n)` rotates the `n`-bit pattern `x` left by `k` places: each bit moves `k` places up, and the bits that leave the top come back in at the bottom. `k` may be 0 or more than `n`.",
        "`pack565(r, g, b)` packs a colour into 16 bits, 5 bits of red at the top, 6 of green and 5 of blue at the bottom, and `unpack565(c)` returns the tuple `(r, g, b)` again.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "bits.py",
        starterCode: `def to_signed(u, n):
    return u


def wrap_add(a, b, n):
    return a + b


def popcount(x):
    return 0


def rotate_left(x, k, n):
    return x


def pack565(r, g, b):
    return 0


def unpack565(c):
    return (0, 0, 0)
`,
        tests: `def test_to_signed():
    expect_equal(to_signed(0, 8), 0)
    expect_equal(to_signed(127, 8), 127)
    expect_equal(to_signed(128, 8), -128)
    expect_equal(to_signed(255, 8), -1)
    expect_equal(to_signed(0xFFFE, 16), -2)
    expect_equal(to_signed(2 ** 63, 64), -(2 ** 63))


def test_wrap_add():
    expect_equal(wrap_add(3, 4, 8), 7)
    expect_equal(wrap_add(127, 1, 8), -128)
    expect_equal(wrap_add(-128, -1, 8), 127)
    expect_equal(wrap_add(-5, 5, 8), 0)
    expect_equal(wrap_add(2 ** 31 - 1, 1, 32), -(2 ** 31))
    for a in range(-128, 128, 9):
        for b in range(-128, 128, 13):
            expect_equal(-128 <= wrap_add(a, b, 8) <= 127, True)
            expect_equal((wrap_add(a, b, 8) - (a + b)) % 256, 0)


def test_popcount():
    expect_equal(popcount(0), 0)
    expect_equal(popcount(1), 1)
    expect_equal(popcount(0b1011_0110), 5)
    expect_equal(popcount(2 ** 100 - 1), 100)


def test_rotate_left():
    expect_equal(rotate_left(0b0000_0001, 1, 8), 0b0000_0010)
    expect_equal(rotate_left(0b1000_0001, 1, 8), 0b0000_0011)
    expect_equal(rotate_left(0b1100_0000, 3, 8), 0b0000_0110)
    expect_equal(rotate_left(0x12345678, 8, 32), 0x34567812)
    expect_equal(rotate_left(0b1011, 0, 4), 0b1011)
    expect_equal(rotate_left(0b1011, 5, 4), rotate_left(0b1011, 1, 4))
    for x in range(256):
        expect_equal(rotate_left(rotate_left(x, 3, 8), 5, 8), x)


def test_pack565():
    expect_equal(pack565(31, 63, 31), 0xFFFF)
    expect_equal(pack565(31, 0, 0), 0xF800)
    expect_equal(pack565(0, 63, 0), 0x07E0)
    expect_equal(pack565(1, 2, 3), (1 << 11) | (2 << 5) | 3)
    expect_equal(unpack565(0xF800), (31, 0, 0))
    for c in [0, 1, 0x1234, 0xABCD, 0xFFFF]:
        expect_equal(pack565(*unpack565(c)), c)
`,
        concepts: ["sys.bitwise", "sys.masks", "sys.fixed-width", "sys.overflow"],
      },
      solution: `def to_signed(u, n):
    if u & (1 << (n - 1)):
        return u - (1 << n)
    return u


def wrap_add(a, b, n):
    return to_signed((a + b) & ((1 << n) - 1), n)


def popcount(x):
    count = 0
    while x:
        x &= x - 1
        count += 1
    return count


def rotate_left(x, k, n):
    k %= n
    mask = (1 << n) - 1
    return ((x << k) | (x >> (n - k))) & mask


def pack565(r, g, b):
    return (r << 11) | (g << 5) | b


def unpack565(c):
    return (c >> 11) & 0x1F, (c >> 5) & 0x3F, c & 0x1F
`,
    },
    {
      id: "format",
      title: "A binary file",
      prompt: [
        "A file of scores is laid out like this, every integer little-endian:",
        [
          "- a header of 10 bytes: the four bytes `SCOR`, then the version, 1, as an unsigned 16-bit integer, then the number of records as an unsigned 32-bit integer;",
          "- then each record in turn: its id as an unsigned 32-bit integer, its score as a signed 16-bit integer, the length in bytes of its name as an unsigned 8-bit integer, and then the name itself, in UTF-8.",
        ].join("\n"),
        "`write_scores(records)` takes a list of `(id, name, score)` tuples and returns the bytes of the file. A name's length is its length in bytes, not in characters.",
        "`read_scores(data)` reads such bytes back into the list of `(id, name, score)` tuples. It raises `ValueError` if the bytes do not start with `SCOR`.",
        "`utf8_count(data)` returns how many characters the UTF-8 bytes `data` hold, without decoding them: count the bytes that start a character, which are all but those whose top two bits are 10.",
        "Use `struct` for the integers, with a format that gives the byte order.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "scores.py",
        starterCode: `import struct


def write_scores(records):
    return b""


def read_scores(data):
    return []


def utf8_count(data):
    return len(data)
`,
        tests: `def test_empty_file():
    expect_equal(write_scores([]), b"SCOR\\x01\\x00\\x00\\x00\\x00\\x00")
    expect_equal(read_scores(b"SCOR\\x01\\x00\\x00\\x00\\x00\\x00"), [])


def test_one_record():
    data = write_scores([(7, "ab", -2)])
    expect_equal(data[:10], b"SCOR\\x01\\x00\\x01\\x00\\x00\\x00")
    expect_equal(data[10:], b"\\x07\\x00\\x00\\x00\\xfe\\xff\\x02ab")


def test_name_length_in_bytes():
    data = write_scores([(1, "café", 300)])
    expect_equal(data[16], 5)
    expect_equal(len(data), 10 + 7 + 5)


def test_reads_a_file():
    data = bytes.fromhex("53434f52 0100 02000000" + "0a000000 6400 03 616e75" + "0b000000 9cff 02 6a6f")
    expect_equal(read_scores(data), [(10, "anu", 100), (11, "jo", -100)])


def test_round_trip():
    records = [(1, "Asha", 95), (2, "Zoë", -7), (300000, "₹ trader", 32767), (4, "", -32768)]
    expect_equal(read_scores(write_scores(records)), records)


def test_bad_magic():
    with expect_raises(ValueError):
        read_scores(b"JUNK\\x01\\x00\\x00\\x00\\x00\\x00")


def test_utf8_count():
    expect_equal(utf8_count(b""), 0)
    expect_equal(utf8_count(b"hello"), 5)
    for text in ["café", "₹100", "日本語", "naïve Ελλάδα"]:
        expect_equal(utf8_count(text.encode()), len(text))
`,
        concepts: ["sys.bytes", "sys.utf8", "sys.byte-order", "sys.binary-formats"],
      },
      solution: `import struct


def write_scores(records):
    out = bytearray(struct.pack("<4sHI", b"SCOR", 1, len(records)))
    for record_id, name, score in records:
        raw = name.encode()
        out += struct.pack("<IhB", record_id, score, len(raw))
        out += raw
    return bytes(out)


def read_scores(data):
    magic, version, count = struct.unpack("<4sHI", data[:10])
    if magic != b"SCOR":
        raise ValueError("not a scores file")
    records = []
    at = 10
    for _ in range(count):
        record_id, score, length = struct.unpack("<IhB", data[at:at + 7])
        at += 7
        name = data[at:at + length].decode()
        at += length
        records.append((record_id, name, score))
    return records


def utf8_count(data):
    return sum(1 for b in data if b & 0xC0 != 0x80)
`,
    },
    {
      id: "heap",
      title: "An allocator",
      prompt: [
        "Write the heap of a small machine. Define a class `Heap` whose `__init__(self, size)` keeps `self.memory`, a `bytearray` of `size` bytes, all of them free at first. An address is an index into it.",
        "`alloc(self, n)` hands out `n` bytes, `n` at least 1: it returns the address of the first free run of at least `n` bytes, counting from address 0, taking its first `n` bytes and leaving the rest free; or `None` when no free run is long enough.",
        "`free(self, address)` gives back the block that `alloc` handed out at that address. Freed bytes join any free bytes on either side into one run, so that a later `alloc` can use them together. It raises `ValueError` for an address that is not the start of a block in use, which catches a double free.",
        "`store_int(self, address, value)` writes a signed 32-bit integer there in little-endian order, as `*p = value` does for an int pointer, and `load_int(self, address)` reads one back. Both raise `ValueError` unless all four bytes lie inside a single block in use, which catches a use after free and a write past the end of a block.",
        "`in_use(self)` returns how many bytes are handed out and not yet freed.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "heap.py",
        starterCode: `class Heap:
    def __init__(self, size):
        self.memory = bytearray(size)

    def alloc(self, n):
        return None

    def free(self, address):
        pass

    def store_int(self, address, value):
        pass

    def load_int(self, address):
        return 0

    def in_use(self):
        return 0
`,
        tests: `def test_first_fit():
    heap = Heap(32)
    expect_equal(heap.alloc(8), 0)
    expect_equal(heap.alloc(8), 8)
    expect_equal(heap.alloc(20), None)
    expect_equal(heap.alloc(16), 16)
    expect_equal(heap.alloc(1), None)
    expect_equal(heap.in_use(), 32)


def test_reuse_and_join():
    heap = Heap(32)
    a = heap.alloc(8)
    b = heap.alloc(8)
    c = heap.alloc(8)
    heap.free(a)
    expect_equal(heap.alloc(4), 0)
    heap.free(b)
    expect_equal(heap.alloc(12), 4)
    heap.free(c)
    heap.free(0)
    heap.free(4)
    expect_equal(heap.in_use(), 0)
    expect_equal(heap.alloc(32), 0)


def test_double_free():
    heap = Heap(16)
    a = heap.alloc(4)
    heap.free(a)
    with expect_raises(ValueError):
        heap.free(a)


def test_free_of_a_wild_address():
    heap = Heap(16)
    heap.alloc(8)
    with expect_raises(ValueError):
        heap.free(4)


def test_load_and_store():
    heap = Heap(16)
    a = heap.alloc(8)
    heap.store_int(a, -2)
    heap.store_int(a + 4, 258)
    expect_equal(heap.load_int(a), -2)
    expect_equal(heap.load_int(a + 4), 258)
    expect_equal(heap.memory[:8], bytearray(b"\\xfe\\xff\\xff\\xff\\x02\\x01\\x00\\x00"))


def test_use_after_free():
    heap = Heap(16)
    a = heap.alloc(4)
    heap.store_int(a, 7)
    heap.free(a)
    with expect_raises(ValueError):
        heap.load_int(a)


def test_past_the_end():
    heap = Heap(16)
    a = heap.alloc(6)
    heap.alloc(6)
    with expect_raises(ValueError):
        heap.store_int(a + 4, 1)
    with expect_raises(ValueError):
        heap.load_int(14)
`,
        concepts: [
          "sys.heap",
          "sys.pointers",
          "sys.pointer-arithmetic",
          "sys.c-basics",
          "sys.c-arrays",
          "sys.memory-bugs",
        ],
      },
      solution: `class Heap:
    def __init__(self, size):
        self.memory = bytearray(size)
        self.blocks = {}

    def _free_runs(self):
        runs = []
        at = 0
        for start in sorted(self.blocks):
            if start > at:
                runs.append((at, start - at))
            at = start + self.blocks[start]
        if at < len(self.memory):
            runs.append((at, len(self.memory) - at))
        return runs

    def alloc(self, n):
        for start, length in self._free_runs():
            if length >= n:
                self.blocks[start] = n
                return start
        return None

    def free(self, address):
        if address not in self.blocks:
            raise ValueError(f"{address} is not the start of a block in use")
        del self.blocks[address]

    def _check(self, address):
        for start, length in self.blocks.items():
            if start <= address and address + 4 <= start + length:
                return
        raise ValueError(f"bytes {address} to {address + 3} are not inside one block in use")

    def store_int(self, address, value):
        self._check(address)
        self.memory[address:address + 4] = value.to_bytes(4, "little", signed=True)

    def load_int(self, address):
        self._check(address)
        return int.from_bytes(self.memory[address:address + 4], "little", signed=True)

    def in_use(self):
        return sum(self.blocks.values())
`,
    },
    {
      id: "machine",
      title: "Processes, calls and files",
      prompt: [
        "Define five functions about a running Linux machine.",
        "`descendants(parents, pid)` takes a dictionary from each process's PID to its parent's PID and returns every process below `pid`, its children, their children and so on, in breadth-first order, visiting each process's children in increasing order of PID.",
        "`shell_status(status)` takes the raw status `wait` gives a parent: if its lowest 7 bits are not 0, they are the signal that killed the child; otherwise the child's exit status is the next 8 bits up. It returns the `$?` a shell shows: the exit status, or 128 plus the signal.",
        '`max_depth(events)` takes a trace of a program\'s calls, each event `"call <name>"` or `"return"`, starting with only `main` on the stack, and returns the most frames the stack ever held, `main`\'s included. It raises `ValueError` if a `"return"` would pop `main`\'s frame.',
        "`mode_string(mode)` returns the nine letters `ls -l` shows for a mode such as `0o750`.",
        "`new_mode(umask, is_dir)` returns the mode a new file gets, or a new directory when `is_dir` is true: 0o666 or 0o777 with the umask's bits cleared.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "machine.py",
        starterCode: `def descendants(parents, pid):
    return []


def shell_status(status):
    return 0


def max_depth(events):
    return 1


def mode_string(mode):
    return "---------"


def new_mode(umask, is_dir):
    return 0o666
`,
        tests: `def test_descendants():
    parents = {2: 1, 3: 1, 4: 2, 5: 3, 6: 4, 9: 2}
    expect_equal(descendants(parents, 1), [2, 3, 4, 9, 5, 6])
    expect_equal(descendants(parents, 2), [4, 9, 6])
    expect_equal(descendants(parents, 6), [])


def test_descendants_of_a_long_chain():
    parents = {pid: pid - 1 for pid in range(2, 3000)}
    expect_equal(len(descendants(parents, 1)), 2998)


def test_shell_status():
    expect_equal(shell_status(0), 0)
    expect_equal(shell_status(3 << 8), 3)
    expect_equal(shell_status(255 << 8), 255)
    expect_equal(shell_status(2), 130)
    expect_equal(shell_status(9), 137)
    expect_equal(shell_status(15), 143)


def test_max_depth():
    expect_equal(max_depth([]), 1)
    expect_equal(max_depth(["call f", "call g", "return", "call h", "call k", "return", "return", "return"]), 4)
    expect_equal(max_depth(["call a", "return"] * 50), 2)


def test_max_depth_catches_a_bad_trace():
    with expect_raises(ValueError):
        max_depth(["call f", "return", "return"])


def test_mode_string():
    expect_equal(mode_string(0o750), "rwxr-x---")
    expect_equal(mode_string(0o644), "rw-r--r--")
    expect_equal(mode_string(0), "---------")
    expect_equal(mode_string(0o421), "r---w---x")


def test_new_mode():
    expect_equal(new_mode(0o022, False), 0o644)
    expect_equal(new_mode(0o022, True), 0o755)
    expect_equal(new_mode(0o077, False), 0o600)
    expect_equal(new_mode(0o027, True), 0o750)
    expect_equal(new_mode(0o111, False), 0o666)
`,
        concepts: ["sys.processes", "sys.signals", "sys.permissions", "sys.stack"],
      },
      solution: `from collections import deque


def descendants(parents, pid):
    children = {}
    for child, parent in parents.items():
        children.setdefault(parent, []).append(child)
    found = []
    queue = deque([pid])
    while queue:
        for child in sorted(children.get(queue.popleft(), [])):
            found.append(child)
            queue.append(child)
    return found


def shell_status(status):
    signal = status & 0x7F
    if signal:
        return 128 + signal
    return (status >> 8) & 0xFF


def max_depth(events):
    depth = deepest = 1
    for event in events:
        if event == "return":
            if depth == 1:
                raise ValueError("a return with only main on the stack")
            depth -= 1
        else:
            depth += 1
            deepest = max(deepest, depth)
    return deepest


def mode_string(mode):
    out = ""
    for shift in [6, 3, 0]:
        bits = (mode >> shift) & 0o7
        out += ("r" if bits & 4 else "-") + ("w" if bits & 2 else "-") + ("x" if bits & 1 else "-")
    return out


def new_mode(umask, is_dir):
    return (0o777 if is_dir else 0o666) & ~umask
`,
    },
    {
      id: "memory",
      title: "Memory",
      prompt: [
        "Define four functions about how a C program's memory is laid out and reached.",
        '`layout(fields)` lays out a C struct as gcc does on 64-bit Linux. `fields` is a list of `(name, type)` pairs, each type one of `"char"`, `"short"`, `"int"`, `"long"`, `"double"` and `"pointer"`, of sizes 1, 2, 4, 8, 8 and 8, each aligned to its own size. Each field goes at the first offset after the one before that is a multiple of its alignment, and the struct\'s size is rounded up to a multiple of its largest alignment. Return a tuple of a dictionary from each name to its offset, and the size.',
        "`region_of(regions, address)` takes a list of `(start, end, name)` tuples, a region holding the addresses from `start` up to but not including `end`, and returns the name of the region holding `address`, or `None`.",
        '`translate(table, address, write)` translates a virtual address with 4096-byte pages. `table` maps a page number to a pair `(frame, writable)`. Return the physical address, or the string `"SIGSEGV"` if the page is not in the table, or if `write` is true and the page is not writable.',
        '`asan(blocks, address)` names a bad access as AddressSanitizer would. `blocks` is a list of `(start, size, freed)` tuples, and every block has 16 poisoned bytes just after it. Return `"heap-use-after-free"` for an address inside a freed block, `"heap-buffer-overflow"` for one in the 16 bytes after any block, `"ok"` for one inside a block in use, and `"wild"` otherwise.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "memory.py",
        starterCode: `def layout(fields):
    return ({}, 0)


def region_of(regions, address):
    return None


def translate(table, address, write):
    return address


def asan(blocks, address):
    return "ok"
`,
        tests: `def test_layout_pads():
    expect_equal(layout([("c", "char"), ("n", "int")]), ({"c": 0, "n": 4}, 8))
    expect_equal(layout([("a", "char"), ("d", "double"), ("b", "char")]), ({"a": 0, "d": 8, "b": 16}, 24))


def test_layout_without_padding():
    expect_equal(layout([("p", "pointer"), ("n", "int"), ("s", "short"), ("c", "char")]), ({"p": 0, "n": 8, "s": 12, "c": 14}, 16))
    expect_equal(layout([("x", "short")]), ({"x": 0}, 2))
    expect_equal(layout([]), ({}, 0))


def test_region_of():
    regions = [(0x1000, 0x3000, "code"), (0x8000, 0x9000, "[heap]"), (0x7FF0000, 0x8000000, "[stack]")]
    expect_equal(region_of(regions, 0x1000), "code")
    expect_equal(region_of(regions, 0x8FFF), "[heap]")
    expect_equal(region_of(regions, 0x3000), None)
    expect_equal(region_of(regions, 0), None)


def test_translate():
    table = {0x12: (0x7A, True), 0x13: (0x3C, False)}
    expect_equal(translate(table, 0x12ABC, True), 0x7AABC)
    expect_equal(translate(table, 0x13004, False), 0x3C004)
    expect_equal(translate(table, 0x13004, True), "SIGSEGV")
    expect_equal(translate(table, 0x14000, False), "SIGSEGV")


def test_asan():
    blocks = [(0, 8, False), (40, 4, True)]
    expect_equal(asan(blocks, 7), "ok")
    expect_equal(asan(blocks, 41), "heap-use-after-free")
    expect_equal(asan(blocks, 8), "heap-buffer-overflow")
    expect_equal(asan(blocks, 59), "heap-buffer-overflow")
    expect_equal(asan(blocks, 24), "wild")
`,
        concepts: ["sys.structs", "sys.alignment", "sys.address-space", "sys.virtual-memory", "sys.sanitisers"],
      },
      solution: `SIZES = {"char": 1, "short": 2, "int": 4, "long": 8, "double": 8, "pointer": 8}


def layout(fields):
    offsets = {}
    at = 0
    largest = 1
    for name, kind in fields:
        size = SIZES[kind]
        at = (at + size - 1) // size * size
        offsets[name] = at
        at += size
        largest = max(largest, size)
    size = (at + largest - 1) // largest * largest if fields else 0
    return (offsets, size)


def region_of(regions, address):
    for start, end, name in regions:
        if start <= address < end:
            return name
    return None


def translate(table, address, write):
    page, offset = divmod(address, 4096)
    if page not in table:
        return "SIGSEGV"
    frame, writable = table[page]
    if write and not writable:
        return "SIGSEGV"
    return frame * 4096 + offset


def asan(blocks, address):
    for start, size, freed in blocks:
        if start <= address < start + size:
            return "heap-use-after-free" if freed else "ok"
        if start + size <= address < start + size + 16:
            return "heap-buffer-overflow"
    return "wild"
`,
    },
    {
      id: "build",
      title: "Building and running",
      prompt: [
        "Define five functions about how a program is built, found, run and watched.",
        '`preprocess(files, name)` takes a dictionary from each file\'s name to its list of lines and returns the lines file `name` becomes, each line `#include "other"` replaced by the lines of that file, themselves preprocessed, and each file pasted in at most once, as include guards make it.',
        "`link(objects)` takes a dictionary from each object file's name to a pair of lists, the names it defines and the names it uses, and returns a dictionary from every name used to the file that defines it. It raises `ValueError` for a name used but defined nowhere, and for a name defined in two files.",
        "`find(path, programs, name)` finds a command as bash does: `path` is a PATH string and `programs` maps each full path on disk to whether its x bit is set. It returns a pair: the full path of the first program of that name that can run and 0; or, if none can, the first full path of that name that exists and 126; or `None` and 127.",
        "`write_calls(pieces, size)` counts the write system calls a buffered writer makes for a list of strings written one after another: it writes exactly `size` characters each time its buffer holds that many, and what is left once at the end, if anything.",
        "`zombies(ps)` takes what `ps -o pid,ppid,stat,comm` prints, a header line and then a line for each process, and returns the sorted list of the PIDs whose state starts with `Z`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "build.py",
        starterCode: `def preprocess(files, name):
    return files[name]


def link(objects):
    return {}


def find(path, programs, name):
    return (None, 127)


def write_calls(pieces, size):
    return 0


def zombies(ps):
    return []
`,
        tests: `def test_preprocess():
    files = {"a.c": ['#include "b.h"', '#include "c.h"', "int a;"], "b.h": ['#include "c.h"', "int b;"], "c.h": ["int c;"]}
    expect_equal(preprocess(files, "a.c"), ["int c;", "int b;", "int a;"])
    expect_equal(preprocess({"x.c": ["int x;"]}, "x.c"), ["int x;"])


def test_link():
    objects = {"main.o": (["main"], ["area", "puts"]), "geo.o": (["area"], ["sqrt"]), "libc.o": (["puts", "sqrt"], [])}
    expect_equal(link(objects), {"area": "geo.o", "puts": "libc.o", "sqrt": "libc.o"})


def test_link_errors():
    with expect_raises(ValueError):
        link({"a.o": (["main"], ["cube"])})
    with expect_raises(ValueError):
        link({"a.o": (["f"], []), "b.o": (["f"], [])})


def test_find():
    programs = {"/a/tool": True, "/b/tool": True, "/a/draft": False, "/c/draft": False}
    expect_equal(find("/a:/b", programs, "tool"), ("/a/tool", 0))
    expect_equal(find("/b:/a", programs, "tool"), ("/b/tool", 0))
    expect_equal(find("/c:/a", programs, "draft"), ("/c/draft", 126))
    expect_equal(find("/a:/b", programs, "nope"), (None, 127))


def test_write_calls():
    expect_equal(write_calls([], 4), 0)
    expect_equal(write_calls(["abcdefgh"], 4), 2)
    expect_equal(write_calls(["a", "bc", "def", "g"], 3), 3)
    expect_equal(write_calls(["x"] * 10000, 4096), 3)


def test_zombies():
    ps = "    PID    PPID STAT COMMAND\\n   4087    4001 Ss   bash\\n   4133    4120 Z    python3\\n   4131    4120 Z+   python3\\n   4120    4087 S    python3\\n"
    expect_equal(zombies(ps), [4131, 4133])
    expect_equal(zombies("PID PPID STAT COMMAND\\n"), [])
`,
        concepts: [
          "sys.compilation",
          "sys.linking",
          "sys.environment",
          "sys.syscalls",
          "sys.files",
          "sys.process-tools",
        ],
      },
      solution: `def preprocess(files, name, seen=None):
    if seen is None:
        seen = set()
    seen.add(name)
    out = []
    for line in files[name]:
        if line.startswith('#include "'):
            other = line.split('"')[1]
            if other not in seen:
                out += preprocess(files, other, seen)
        else:
            out.append(line)
    return out


def link(objects):
    where = {}
    for obj, (defines, uses) in objects.items():
        for symbol in defines:
            if symbol in where:
                raise ValueError(f"multiple definition of {symbol}")
            where[symbol] = obj
    found = {}
    for obj, (defines, uses) in objects.items():
        for symbol in uses:
            if symbol not in where:
                raise ValueError(f"undefined reference to {symbol}")
            found[symbol] = where[symbol]
    return found


def find(path, programs, name):
    denied = None
    for folder in path.split(":"):
        full = folder + "/" + name
        if full in programs:
            if programs[full]:
                return (full, 0)
            if denied is None:
                denied = full
    if denied is not None:
        return (denied, 126)
    return (None, 127)


def write_calls(pieces, size):
    held = 0
    calls = 0
    for piece in pieces:
        held += len(piece)
        calls += held // size
        held %= size
    return calls + (1 if held else 0)


def zombies(ps):
    pids = []
    for line in ps.splitlines()[1:]:
        words = line.split()
        if words[2].startswith("Z"):
            pids.append(int(words[0]))
    return sorted(pids)
`,
    },
  ],
};
