import "server-only";
import { mistakes } from "@/content/algebra";
import { number, output, program, quick, retry, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const PAGE = 4096;
const hex = (n: number) => `0x${n.toString(16)}`;
const fenced = (lines: string[], lang = "") => "```" + lang + "\n" + lines.join("\n") + "\n```";

/** Where each region of a process might start, chosen afresh, as ASLR chooses: pages, in hex. */
function layout(rng: Rng) {
  const program = 0x555500000000 + rng.int(0x100, 0xfff) * 0x100000;
  const heap = program + rng.int(0x10, 0x3ff) * 0x100000;
  const libc = 0x7f0000000000 + rng.int(0x100, 0xfff) * 0x1000000;
  const stack = 0x7ffc00000000 + rng.int(0x100, 0xfff) * 0x100000;
  const pages = (n: number) => n * PAGE;
  return [
    {
      kind: "code",
      start: program + pages(1),
      end: program + pages(rng.int(2, 4)),
      perms: "r-xp",
      name: "/usr/bin/app",
    },
    { kind: "data", start: program + pages(6), end: program + pages(7), perms: "rw-p", name: "/usr/bin/app" },
    { kind: "heap", start: heap, end: heap + pages(rng.int(20, 40)), perms: "rw-p", name: "[heap]" },
    { kind: "library", start: libc, end: libc + pages(rng.int(300, 400)), perms: "r-xp", name: "libc.so.6" },
    { kind: "stack", start: stack, end: stack + pages(rng.int(30, 40)), perms: "rw-p", name: "[stack]" },
  ];
}
type Region = ReturnType<typeof layout>[number];
const mapsLine = (r: Region) => `${r.start.toString(16)}-${r.end.toString(16)} ${r.perms} ${r.name}`;
const pyRegions = (regions: Region[]) =>
  `[${regions.map((r) => `(${hex(r.start)}, ${hex(r.end)}, "${r.kind}")`).join(", ")}]`;

/** Where a thing in a C program lives while it runs, and the line that makes it, with names and values chosen afresh. */
function place(rng: Rng) {
  const fn = rng.pick(["area", "scale", "clamp", "parse", "render", "lookup"]);
  const v = rng.pick(["limit", "total", "count", "width", "depth", "level", "steps"]);
  const p = rng.pick(["xs", "buf", "row", "items", "cells"]);
  const k = rng.int(2, 99);
  const n = rng.pick([16, 24, 40, 64, 100, 128]);
  return rng.pick([
    {
      what: `the machine code of \`${fn}\``,
      line: `int ${fn}(int w, int h) { return w * h + ${k}; }`,
      key: "machine code",
      where: "code",
    },
    { what: `\`${v}\`, declared at the top level`, line: `int ${v} = ${k};`, key: "top level", where: "data" },
    { what: `\`${v}\`, declared at the top level`, line: `int ${v};`, key: "top level", where: "data" },
    { what: `\`${v}\`, declared inside a function`, line: `static int ${v} = ${k};`, key: "static", where: "data" },
    { what: `\`${v}\`, declared inside a function`, line: `int ${v} = ${k};`, key: "inside", where: "stack" },
    {
      what: `the ${n} bytes \`${p}\` points to`,
      line: `char *${p} = malloc(${n});  /* inside a function */`,
      key: "points to",
      where: "heap",
    },
    {
      what: `the pointer \`${p}\` itself`,
      line: `char *${p} = malloc(${n});  /* inside a function */`,
      key: "itself",
      where: "stack",
    },
  ] as const);
}

const templates: Generator[] = [
  // The address space.
  quick({
    id: "sys.address-space.region",
    concept: "sys.address-space",
    slot: "as-regions",
    seconds: 40,
    make(rng) {
      const at = place(rng);
      const item = word(
        `While this C program runs, in which region is ${at.what}: code, data, heap or stack?\n\n${fenced([at.line], "c")}`,
        at.where,
        {
          ...(at.where === "data" ? { accept: ["bss"] } : at.where === "code" ? { accept: ["text"] } : {}),
          check: `{"machine code": "code", "top level": "data", "inside": "stack", "static": "data", "points to": "heap", "itself": "stack"}[${JSON.stringify(at.key)}]`,
          explanation: {
            code: "A function's instructions are machine code, in the code region, mapped r-x so they can be run but never changed.",
            data: "Globals and static variables last as long as the program, so they live in the data region, mapped rw-; those that start at zero are in its part called bss.",
            stack:
              "A variable declared inside a function, without static, lives in its call's frame on the stack, and goes when the call returns. A pointer is a variable like any other, wherever the block it points to is.",
            heap: "malloc hands out blocks from the heap, which lasts until each block is freed, whatever happens to the frame of the call that asked for it.",
          }[at.where],
          hints: ["How long must it last?", "Only blocks from malloc are on the heap."],
        },
      );
      return { ...item, wrong: ["code", "data", "heap", "stack"].filter((w) => w !== at.where) };
    },
  }),
  quick({
    id: "sys.address-space.span",
    concept: "sys.address-space",
    slot: "as-maps",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const r = rng.pick(layout(rng).filter((x) => x.kind !== "library"));
        const pages = (r.end - r.start) / PAGE;
        const runs = r.perms.includes("x") ? "True" : "False";
        const answer = `${pages} ${runs}`;
        const wrong = mistakes(answer, [
          `${pages * PAGE} ${runs}`,
          `${pages} ${runs === "True" ? "False" : "True"}`,
          `${pages - 1} ${runs}`,
          `${pages + 1} ${runs}`,
        ]);
        if (wrong.length < 3) return null;
        const item = output(
          `line = "${mapsLine(r).replace(r.perms, `${r.perms} 00000000 00:00 0`)}"\nwords = line.split()\nstart, end = [int(x, 16) for x in words[0].split("-")]\nprint((end - start) // 4096, "x" in words[1])\n`,
          answer,
          {
            explanation: `The region is ${hex(r.end - r.start)} bytes long, and a page is 0x1000, so it spans ${pages} pages. Its permissions, ${r.perms}, ${
              runs === "True" ? "include x: it holds code" : "do not include x, so nothing in it can be run"
            }.`,
            hints: ["Subtract the start from the end.", "A page is 4096 bytes, 0x1000."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.address-space.find",
    concept: "sys.address-space",
    slot: "as-maps",
    seconds: 90,
    make(rng) {
      const regions = layout(rng);
      const inside = rng.int(0, 5);
      let address: number;
      let answer: string;
      if (inside === 5) {
        // Just past the end of a region: no region holds it.
        const r = rng.pick(regions);
        address = r.end + rng.int(0, 0xfff);
        answer = "none";
      } else {
        const r = regions[inside];
        address = r.start + rng.int(0, (r.end - r.start) / 16 - 1) * 16;
        answer = r.kind;
      }
      return word(
        `A process's maps list:\n\n${fenced(regions.map(mapsLine))}\n\nWhich region holds the address ${hex(address)}? Answer code, data, heap, library, stack, or none.`,
        answer,
        {
          check: `next((k for s, e, k in ${pyRegions(regions)} if s <= ${hex(address)} < e), "none")`,
          explanation:
            answer === "none"
              ? `${hex(address)} is at or past the end of a region and before the next one starts, and a region's end address is not in it, so no region holds it: an access there is a segmentation fault.`
              : `${hex(address)} is at least the start of the ${answer} region and below its end, so the ${answer} region holds it.`,
          hints: [
            "Compare the address with each start and end, digit by digit from the left.",
            "A region's end is the first address past it.",
          ],
        },
      );
    },
  }),
  slow({
    id: "sys.address-space.write",
    concept: "sys.address-space",
    slot: "as-regions",
    make(rng) {
      const regions = layout(rng);
      const text = regions.map((r) => mapsLine(r).replace(r.perms, `${r.perms} 00000000 00:00 0`)).join("\\n");
      if (rng.pick([true, false])) {
        const letter = rng.pick(["r", "w", "x"]);
        const total = regions.filter((r) => r.perms.includes(letter)).reduce((s, r) => s + (r.end - r.start), 0);
        return program(
          `Define \`total(maps, letter)\`, which takes the text of a maps file and returns how many bytes lie in regions whose permissions include \`letter\`: \`"r"\`, \`"w"\` or \`"x"\`. Then print \`total(maps, "${letter}")\` with \`maps = "${text}"\`.`,
          {
            fileName: "total.py",
            starterCode: `def total(maps, letter):\n    return 0\n\n\nmaps = "${text}"\n`,
            tests: `SMALL = "1000-3000 r-xp 0 0 0 /bin/a\\n5000-6000 rw-p 0 0 0 [heap]\\n9000-a000 r--p 0 0 0 /bin/a"\n\n\ndef test_letters():\n    expect_equal(total(SMALL, "x"), 0x2000)\n    expect_equal(total(SMALL, "w"), 0x1000)\n    expect_equal(total(SMALL, "r"), 0x4000)\n\n\ndef test_empty():\n    expect_equal(total("", "r"), 0)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${total}\n`)})\n`,
          },
          `def total(maps, letter):\n    size = 0\n    for line in maps.splitlines():\n        words = line.split()\n        start, end = [int(x, 16) for x in words[0].split("-")]\n        if letter in words[1]:\n            size += end - start\n    return size\n\n\nmaps = "${text}"\nprint(total(maps, "${letter}"))\n`,
          ["Split each line into words: the addresses, then the permissions.", "int(text, 16) reads hex."],
        );
      }
      const r = rng.pick(regions);
      const access = rng.pick(["read", "write", "run"] as const);
      const letter = { read: "r", write: "w", run: "x" }[access];
      const address = r.start + rng.int(0, 255) * 16;
      const answer = r.perms.includes(letter) ? "ok" : "SIGSEGV";
      return program(
        `An access is allowed only inside a region whose permissions include its letter: \`r\` to read, \`w\` to write, \`x\` to run. Define \`access(maps, address, kind)\`, which takes the text of a maps file, an address and \`"read"\`, \`"write"\` or \`"run"\`, and returns \`"ok"\` if the access is allowed and \`"SIGSEGV"\` if it is not, outside every region too. Then print \`access(maps, ${hex(address)}, "${access}")\` with \`maps = "${text}"\`.`,
        {
          fileName: "access.py",
          starterCode: `def access(maps, address, kind):\n    return "ok"\n\n\nmaps = "${text}"\n`,
          tests: `SMALL = "1000-3000 r-xp 0 0 0 /bin/a\\n5000-6000 rw-p 0 0 0 [heap]"\n\n\ndef test_allowed():\n    expect_equal(access(SMALL, 0x1000, "run"), "ok")\n    expect_equal(access(SMALL, 0x5ff0, "write"), "ok")\n\n\ndef test_refused():\n    expect_equal(access(SMALL, 0x2000, "write"), "SIGSEGV")\n    expect_equal(access(SMALL, 0x5000, "run"), "SIGSEGV")\n\n\ndef test_outside():\n    expect_equal(access(SMALL, 0x3000, "read"), "SIGSEGV")\n    expect_equal(access(SMALL, 0, "read"), "SIGSEGV")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${answer}\n`)})\n`,
        },
        `def access(maps, address, kind):\n    letter = {"read": "r", "write": "w", "run": "x"}[kind]\n    for line in maps.splitlines():\n        words = line.split()\n        start, end = [int(x, 16) for x in words[0].split("-")]\n        if start <= address < end:\n            return "ok" if letter in words[1] else "SIGSEGV"\n    return "SIGSEGV"\n\n\nmaps = "${text}"\nprint(access(maps, ${hex(address)}, "${access}"))\n`,
        ["Find the region that holds the address, if any.", "A region's end is the first address past it."],
      );
    },
  }),

  // Pages.
  quick({
    id: "sys.virtual-memory.split",
    concept: "sys.virtual-memory",
    slot: "vm-pages",
    seconds: 40,
    make(rng) {
      return retry(() => {
        const address = rng.int(0x11000, 0xfffff);
        const page = Math.floor(address / PAGE);
        const offset = address % PAGE;
        if (offset < 0x100) return null;
        const askPage = rng.pick([true, false]);
        const right = hex(askPage ? page : offset);
        const wrong = mistakes(
          right,
          askPage
            ? [hex(Math.floor(address / 256)), hex(offset), hex(Math.floor(address / 16)), hex(page + 1)]
            : [hex(address % 256), hex(page), hex(address % 0x10000), hex(offset + 1)],
        );
        if (wrong.length < 3) return null;
        const item = word(
          `With 4096-byte pages, what is the ${askPage ? "page number" : "offset within its page"} of the virtual address ${hex(address)}? Answer in hex.`,
          right,
          {
            check: askPage ? `hex(${hex(address)} >> 12)` : `hex(${hex(address)} & 0xfff)`,
            explanation: `A page is 0x1000 bytes, so the last three hex digits of ${hex(address)} are the offset, ${hex(offset)}, and the digits before them are the page number, ${hex(page)}.`,
            hints: ["4096 is 0x1000.", "The offset is the last three hex digits."],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.virtual-memory.pages",
    concept: "sys.virtual-memory",
    slot: "vm-faults",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.int(2, 12) * 1000 + rng.pick([0, 96, 500]);
        const at = rng.pick([0, rng.int(1, 63) * 64]);
        const value = Math.ceil((at + n) / PAGE);
        const wrong = mistakes(
          String(value),
          [Math.ceil(n / PAGE), Math.floor((at + n) / PAGE), value + 1, Math.floor(n / PAGE)]
            .filter((w) => w > 0)
            .map(String),
        );
        if (wrong.length < 3) return null;
        const item = number(
          `A block of ${n} bytes starts ${at === 0 ? "at the very start of a page" : `${at} bytes into a page`}. How many 4096-byte pages does it touch, from its first byte to its last?`,
          value,
          {
            check: `(${at} + ${n} - 1) // 4096 + 1`,
            explanation: `Its last byte is ${at + n - 1} bytes from the start of its first page, and ${at + n - 1} // 4096 is ${value - 1}, so it touches pages 0 to ${value - 1} of them: ${value}.`,
            hints: [
              "Where, from the start of the first page, is its last byte?",
              "Count every page it reaches into, even a little.",
            ],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  short({
    id: "sys.virtual-memory.translate",
    concept: "sys.virtual-memory",
    slot: "vm-pages",
    seconds: 80,
    make(rng) {
      return retry(() => {
        const first = rng.int(0x10, 0xf0);
        const pages = [first, first + 1, first + rng.int(2, 6)];
        const frames = pages.map(() => rng.int(0x100, 0xfff));
        if (new Set(frames).size < 3) return null;
        const i = rng.int(0, 2);
        const offset = rng.int(0x100, 0xfff);
        const address = pages[i] * PAGE + offset;
        const physical = frames[i] * PAGE + offset;
        const table = pages.map((p, j) => `page ${hex(p)} to frame ${hex(frames[j])}`).join(", ");
        return word(
          `With 4096-byte pages, a page table maps ${table}. What physical address does the virtual address ${hex(address)} become? Answer in hex.`,
          hex(physical),
          {
            accept: [physical.toString(16)],
            check: `hex(({${pages.map((p, j) => `${hex(p)}: ${hex(frames[j])}`).join(", ")}}[${hex(address)} >> 12] << 12) | (${hex(address)} & 0xfff))`,
            explanation: `The last three hex digits, ${offset.toString(16)}, are the offset, and the rest, ${hex(pages[i])}, is the page. The table puts page ${hex(pages[i])} in frame ${hex(frames[i])}, so the physical address is the frame followed by the same offset: ${hex(physical)}.`,
            hints: ["Split off the last three hex digits.", "Replace the page number with its frame."],
          },
        );
      });
    },
  }),
  short({
    id: "sys.virtual-memory.faults",
    concept: "sys.virtual-memory",
    slot: "vm-faults",
    seconds: 90,
    make(rng) {
      return retry(() => {
        const base = rng.int(0x20, 0x80) * PAGE;
        const addresses = Array.from({ length: rng.int(6, 8) }, () => base + rng.int(0, 4 * PAGE - 1));
        const value = new Set(addresses.map((a) => Math.floor(a / PAGE))).size;
        if (value < 2 || value === addresses.length) return null;
        return number(
          `A program has just mapped a region with mmap, so none of its pages is in memory yet. It then reads these addresses, in this order:\n\n${fenced(addresses.map(hex))}\n\nHow many page faults do the reads cause, if no page is ever put out of memory again?`,
          value,
          {
            check: `len({a >> 12 for a in [${addresses.map(hex).join(", ")}]})`,
            explanation: `The first read of each page faults, and the kernel brings the page in; later reads of the same page find it there. The reads touch ${value} different pages, the digits before the last three: ${[
              ...new Set(addresses.map((a) => hex(Math.floor(a / PAGE)))),
            ].join(", ")}.`,
            hints: ["Which page is each address in?", "Only the first touch of a page faults."],
          },
        );
      });
    },
  }),
  slow({
    id: "sys.virtual-memory.write",
    concept: "sys.virtual-memory",
    slot: "vm-pages",
    make(rng) {
      if (rng.pick([true, false])) {
        const pages = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 3).sort();
        const frames = pages.map(() => rng.int(10, 99));
        const table = `{${pages.map((p, j) => `${p}: ${frames[j]}`).join(", ")}}`;
        const i = rng.int(0, 2);
        const offset = rng.int(1, 4095);
        const address = pages[i] * PAGE + offset;
        return program(
          `With 4096-byte pages, a page table is a dictionary from page numbers to frame numbers. Define \`translate(table, address)\`, which returns the physical address a virtual address becomes, and raises \`ValueError\` if its page is not in the table. Then print \`translate(${table}, ${address})\`.`,
          {
            fileName: "translate.py",
            starterCode: "def translate(table, address):\n    return address\n",
            tests: `def test_start_of_page():\n    expect_equal(translate({0: 3}, 0), 3 * 4096)\n\n\ndef test_offset_kept():\n    expect_equal(translate({2: 5}, 2 * 4096 + 17), 5 * 4096 + 17)\n    expect_equal(translate({2: 5}, 3 * 4096 - 1), 6 * 4096 - 1)\n\n\ndef test_missing():\n    with expect_raises(ValueError):\n        translate({2: 5}, 4096)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${frames[i] * PAGE + offset}\n`)})\n`,
          },
          `def translate(table, address):\n    page, offset = divmod(address, 4096)\n    if page not in table:\n        raise ValueError(f"page {page} is not mapped")\n    return table[page] * 4096 + offset\n\n\nprint(translate(${table}, ${address}))\n`,
          ["divmod splits an address into its page and its offset.", "The offset is kept as it is."],
        );
      }
      const frames = rng.int(2, 3);
      const refs = Array.from({ length: 8 }, () => rng.int(1, 5));
      // Least recently used: a full memory puts out the page used longest ago.
      let faults = 0;
      const held: number[] = [];
      for (const p of refs) {
        const at = held.indexOf(p);
        if (at >= 0) held.splice(at, 1);
        else {
          faults += 1;
          if (held.length === frames) held.shift();
        }
        held.push(p);
      }
      return program(
        `When memory is full, the kernel puts a page out to make room, often the one used longest ago. Define \`faults(pages, frames)\`, which takes the list of pages a program touches, in order, and the number of frames it may hold, all empty at the start, and returns how many touches find their page not in memory, putting out the least recently used page when the frames are full. Then print \`faults(${JSON.stringify(refs).replace(/,/g, ", ")}, ${frames})\`.`,
        {
          fileName: "lru.py",
          starterCode: "def faults(pages, frames):\n    return 0\n",
          tests: `def test_fits():\n    expect_equal(faults([1, 2, 1, 2], 2), 2)\n\n\ndef test_least_recent_goes():\n    expect_equal(faults([1, 2, 1, 3, 1, 2], 2), 4)\n\n\ndef test_one_frame():\n    expect_equal(faults([1, 1, 2, 1], 1), 3)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${faults}\n`)})\n`,
        },
        `def faults(pages, frames):\n    held = []\n    count = 0\n    for page in pages:\n        if page in held:\n            held.remove(page)\n        else:\n            count += 1\n            if len(held) == frames:\n                held.pop(0)\n        held.append(page)\n    return count\n\n\nprint(faults(${JSON.stringify(refs).replace(/,/g, ", ")}, ${frames}))\n`,
        [
          "Keep the pages in memory in a list, the least recently used first.",
          "A touch moves its page to the end of the list.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
