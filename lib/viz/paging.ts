/**
 * Two processes running the same program, each with its own address space
 * and page table, for the visual of the lesson on virtual memory: the
 * regions /proc/<pid>/maps lists, the addresses of a few things in them,
 * and what happens when the processor reads, writes or runs one of those
 * addresses, a page at a time. The arithmetic is held against Python's in
 * tests/unit/viz-paging.test.ts, and the outcomes against what Linux does
 * to a C program that makes each access.
 */

/** Bytes in a page on x86-64 Linux, as `getconf PAGESIZE` says. */
export const PAGE = 4096;
/** The low bits of an address that give its offset within the page. */
export const OFFSET_BITS = 12;

export type Kind = "code" | "read-only data" | "data" | "heap" | "library" | "stack";
export type Region = { kind: Kind; start: number; end: number; perms: "r-xp" | "r--p" | "rw-p"; name: string };
/** A page table entry: the frame of real memory a virtual page is in, or null while it is not yet in memory. */
export type Entry = { page: number; frame: number | null; perms: Region["perms"] };
export type Target = { label: string; address: number };
export type Process = { title: string; pid: number; regions: Region[]; table: Entry[]; targets: Target[] };

export const ACCESSES = ["Read", "Write", "Run"] as const;
export type Access = (typeof ACCESSES)[number];

/** The page an address is in. JavaScript's >> works on 32 bits, too few for a 48-bit address, so this divides. */
export const pageOf = (address: number) => Math.floor(address / PAGE);

const PROGRAM = "/usr/bin/counter";
const LIBC = "/usr/lib/x86_64-linux-gnu/libc.so.6";

/** One process's layout, from where Linux put each region this run: ASLR picks different bases each time. */
function process(
  title: string,
  pid: number,
  bases: { program: number; heap: number; libc: number; stack: number },
  frames: { data: number; heap: number; stack: number },
): Process {
  const { program, heap, libc, stack } = bases;
  const regions: Region[] = [
    { kind: "code", start: program + 0x1000, end: program + 0x2000, perms: "r-xp", name: PROGRAM },
    { kind: "read-only data", start: program + 0x2000, end: program + 0x3000, perms: "r--p", name: PROGRAM },
    { kind: "data", start: program + 0x4000, end: program + 0x5000, perms: "rw-p", name: PROGRAM },
    { kind: "heap", start: heap, end: heap + 0x21000, perms: "rw-p", name: "[heap]" },
    { kind: "library", start: libc + 0x28000, end: libc + 0x1b1000, perms: "r-xp", name: LIBC },
    { kind: "stack", start: stack, end: stack + 0x21000, perms: "rw-p", name: "[stack]" },
  ];
  const targets: Target[] = [
    { label: "main", address: program + 0x11e9 },
    { label: '"%d\\n"', address: program + 0x2004 },
    { label: "counter", address: program + 0x4010 },
    { label: "a heap block", address: heap + 0x2a0 },
    { label: "a new heap block", address: heap + 0x12010 },
    { label: "printf", address: libc + 0x600f0 },
    { label: "a local", address: stack + 0x1fc9c },
    { label: "NULL", address: 0 },
  ];
  // The pages this run has touched, and one heap page it has not yet: the program's code and
  // libc's are the same file in both processes, so their frames are shared; the rest are private.
  const table: Entry[] = [
    { page: pageOf(program + 0x1000), frame: 0x1a2b3, perms: "r-xp" },
    { page: pageOf(program + 0x2000), frame: 0x1a2b4, perms: "r--p" },
    { page: pageOf(program + 0x4000), frame: frames.data, perms: "rw-p" },
    { page: pageOf(heap), frame: frames.heap, perms: "rw-p" },
    { page: pageOf(heap + 0x12000), frame: null, perms: "rw-p" },
    { page: pageOf(libc + 0x60000), frame: 0x0c4f1, perms: "r-xp" },
    { page: pageOf(stack + 0x1f000), frame: frames.stack, perms: "rw-p" },
  ];
  return { title, pid, regions, table, targets };
}

export const PROCESSES: Process[] = [
  process(
    "Process 1",
    4120,
    { program: 0x5561a4c3d000, heap: 0x5561c2a1d000, libc: 0x7f3e8a800000, stack: 0x7ffd3b6e1000 },
    { data: 0x2f0a1, heap: 0x3b7c2, stack: 0x05d13 },
  ),
  process(
    "Process 2",
    4121,
    { program: 0x55e3071a2000, heap: 0x55e30a4f1000, libc: 0x7f9c11c00000, stack: 0x7ffe8f12a000 },
    { data: 0x1d9e7, heap: 0x2c460, stack: 0x31f08 },
  ),
];

export const hex = (n: number) => `0x${n.toString(16)}`;

/** A region as /proc/<pid>/maps lists it, shortened: its addresses, its permissions and what it maps. */
export const mapsLine = (r: Region) =>
  `${r.start.toString(16)}-${r.end.toString(16)} ${r.perms} ${r.name.replace("/usr/lib/x86_64-linux-gnu/", "")}`;

export type Outcome =
  | { kind: "ok"; physical: number; frame: number }
  | { kind: "loaded"; physical: number; frame: number }
  | { kind: "unmapped" }
  | { kind: "refused"; perms: Region["perms"] };

export type Translation = {
  page: number;
  offset: number;
  region: Region | null;
  entry: Entry | null;
  outcome: Outcome;
};

/** The frame the kernel hands a page touched for the first time, filled with zeros. */
export const FRESH_FRAME = 0x2e5d0;

const allows = (perms: Region["perms"], access: Access) =>
  access === "Read" ? perms[0] === "r" : access === "Write" ? perms[1] === "w" : perms[2] === "x";

/** What the processor and the kernel do with one access to one address. */
export function translate(p: Process, address: number, access: Access): Translation {
  const page = pageOf(address);
  const offset = address % PAGE;
  const region = p.regions.find((r) => r.start <= address && address < r.end) ?? null;
  const entry = p.table.find((e) => e.page === page) ?? null;
  if (!region || !entry) return { page, offset, region, entry, outcome: { kind: "unmapped" } };
  if (!allows(entry.perms, access))
    return { page, offset, region, entry, outcome: { kind: "refused", perms: entry.perms } };
  if (entry.frame === null)
    return {
      page,
      offset,
      region,
      entry,
      outcome: { kind: "loaded", frame: FRESH_FRAME, physical: FRESH_FRAME * PAGE + offset },
    };
  return {
    page,
    offset,
    region,
    entry,
    outcome: { kind: "ok", frame: entry.frame, physical: entry.frame * PAGE + offset },
  };
}

/** What the visual says happened, in words. */
export function says(t: Translation, access: Access): string {
  const o = t.outcome;
  if (o.kind === "unmapped")
    return "No region holds this address, so the page table has no entry for it. The processor raises a page fault, the kernel finds nothing to map, and it sends the process SIGSEGV: a segmentation fault.";
  if (o.kind === "refused")
    return `The page is mapped ${o.perms.slice(0, 3)}, which does not allow ${
      access === "Write" ? "writing" : access === "Run" ? "running it as code" : "reading"
    }. The processor raises a page fault, and the kernel sends SIGSEGV: a segmentation fault.`;
  if (o.kind === "loaded")
    return "The page is mapped but not yet in memory: the program has never touched it. The processor raises a page fault, the kernel takes a free frame, fills it with zeros, records it in the page table and runs the access again, which now succeeds.";
  return "The page table maps this page to a frame, and allows the access. The processor puts the frame's address and the offset together, and the access goes ahead.";
}
