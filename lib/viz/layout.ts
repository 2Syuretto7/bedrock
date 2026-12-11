/**
 * Where the fields of sixteen records lie in memory, laid out as an array
 * of structs or as a struct of arrays, and which 64-byte cache lines a loop
 * that reads some of the fields must fetch, for the visual of the lesson on
 * data layout. Offsets and sizes are g++'s on x86-64, and the lines are
 * counted from real addresses in tests/unit/viz-cpp.test.ts.
 */

export const LINE = 64;
export const COUNT = 16;

export type Field = { name: string; type: string; size: number; offset: number };
export type Struct = { name: string; fields: Field[]; size: number };

export const STRUCTS: Struct[] = [
  {
    name: "Particle",
    fields: [
      { name: "x", type: "float", size: 4, offset: 0 },
      { name: "y", type: "float", size: 4, offset: 4 },
      { name: "z", type: "float", size: 4, offset: 8 },
      { name: "mass", type: "float", size: 4, offset: 12 },
    ],
    size: 16,
  },
  {
    name: "Order",
    fields: [
      { name: "paid", type: "bool", size: 1, offset: 0 },
      { name: "price", type: "double", size: 8, offset: 8 },
      { name: "qty", type: "int", size: 4, offset: 16 },
    ],
    size: 24,
  },
];

export type Layout = "Array of structs" | "Struct of arrays";
export const LAYOUTS: Layout[] = ["Array of structs", "Struct of arrays"];

/** A run of bytes in one cache line: a field of one record, or padding. */
export type Span = { field: string | null; index: number; bytes: number };
/** One cache line's worth of memory, and whether the loop fetches it. */
export type Line = { spans: Span[]; fetched: boolean };

export type Drawn = { lines: Line[]; fetched: number; used: number };

/** The C++ a layout is written as. */
export function declaration(s: Struct, layout: Layout): string[] {
  if (layout === "Array of structs")
    return [
      `struct ${s.name} {`,
      ...s.fields.map((f) => `    ${f.type} ${f.name};`),
      "};",
      `std::vector<${s.name}> items(${COUNT});`,
    ];
  return [`struct ${s.name}s {`, ...s.fields.map((f) => `    std::vector<${f.type}> ${f.name};`), "};"];
}

/**
 * Byte runs, in address order: for an array of structs one block of records
 * with their padding; for a struct of arrays one block per field, each
 * starting on a line of its own, as a fresh allocation of 64 bytes or more
 * here does.
 */
function blocks(s: Struct, layout: Layout): Span[][] {
  if (layout === "Struct of arrays")
    return s.fields.map((f) => Array.from({ length: COUNT }, (_, i) => ({ field: f.name, index: i, bytes: f.size })));
  const spans: Span[] = [];
  for (let i = 0; i < COUNT; i++) {
    let at = 0;
    for (const f of s.fields) {
      if (f.offset > at) spans.push({ field: null, index: i, bytes: f.offset - at });
      spans.push({ field: f.name, index: i, bytes: f.size });
      at = f.offset + f.size;
    }
    if (s.size > at) spans.push({ field: null, index: i, bytes: s.size - at });
  }
  return [spans];
}

/** Cuts runs of bytes into 64-byte lines, splitting a run that crosses a line. */
function cut(spans: Span[]): Span[][] {
  const lines: Span[][] = [[]];
  let room = LINE;
  for (const span of spans) {
    let left = span.bytes;
    while (left > 0) {
      if (room === 0) {
        lines.push([]);
        room = LINE;
      }
      const take = Math.min(left, room);
      lines.at(-1)!.push({ ...span, bytes: take });
      left -= take;
      room -= take;
    }
  }
  return lines;
}

/** The lines the records take up, which the loop reading these fields fetches, and the bytes it fetches and uses. */
export function draw(s: Struct, layout: Layout, read: string[]): Drawn {
  const lines: Line[] = blocks(s, layout)
    .flatMap(cut)
    .map((spans) => ({ spans, fetched: spans.some((sp) => sp.field !== null && read.includes(sp.field)) }));
  const fetched = lines.filter((l) => l.fetched).length * LINE;
  const used = s.fields.filter((f) => read.includes(f.name)).reduce((sum, f) => sum + f.size * COUNT, 0);
  return { lines, fetched, used };
}
