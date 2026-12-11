/**
 * C structs laid out as gcc lays them out on 64-bit Linux: each field at the
 * first offset after the one before it that is a multiple of its alignment,
 * and the whole padded to a multiple of its largest alignment, so that in an
 * array every element's fields stay aligned too. Every layout the visual of
 * the lesson on structs shows is held against gcc's own offsetof and sizeof
 * in tests/unit/viz-structs.test.ts.
 */

export type CScalar = "char" | "short" | "int" | "long" | "double" | "pointer";

/** A field: a scalar, or an array of `count` of them; a pointer's C type is written out in `cType`. */
export type CField = { name: string; type: CScalar; count?: number; cType?: string };

/** Bytes a scalar takes on 64-bit Linux; each is also its alignment. */
export const SIZE_OF: Record<CScalar, number> = { char: 1, short: 2, int: 4, long: 8, double: 8, pointer: 8 };

export const alignOf = (f: CField) => SIZE_OF[f.type];
export const sizeOf = (f: CField) => SIZE_OF[f.type] * (f.count ?? 1);

export type Placed = { field: CField; offset: number; size: number; padBefore: number };
export type Layout = { fields: Placed[]; size: number; padEnd: number; align: number };

/** Where each field goes, the padding before it, and the struct's size with the padding at its end. */
export function layoutStruct(fields: CField[]): Layout {
  let at = 0;
  const placed = fields.map((field) => {
    const a = alignOf(field);
    const offset = Math.ceil(at / a) * a;
    const padBefore = offset - at;
    at = offset + sizeOf(field);
    return { field, offset, size: sizeOf(field), padBefore };
  });
  const align = Math.max(1, ...fields.map(alignOf));
  const size = Math.ceil(at / align) * align;
  return { fields: placed, size, padEnd: size - at, align };
}

/** Every padding byte, between fields and at the end. */
export const paddingOf = (layout: Layout) => layout.fields.reduce((n, f) => n + f.padBefore, 0) + layout.padEnd;

export const ORDERS = ["As written", "Largest first", "Smallest first"] as const;
export type FieldOrder = (typeof ORDERS)[number];

/** The fields in an order: as written, or sorted by alignment, keeping the written order among equals. */
export function ordered(fields: CField[], order: FieldOrder): CField[] {
  if (order === "As written") return fields;
  const sign = order === "Largest first" ? -1 : 1;
  return fields
    .map((f, i) => ({ f, i }))
    .sort((a, b) => sign * (alignOf(a.f) - alignOf(b.f)) || a.i - b.i)
    .map(({ f }) => f);
}

/** A field's line in a struct's declaration, as C writes it. */
export function declare(f: CField): string {
  const type = f.cType ?? f.type;
  const name = `${f.name}${f.count ? `[${f.count}]` : ""}`;
  return type.endsWith("*") ? `${type}${name};` : `${type} ${name};`;
}

/** A struct's declaration, with its fields in the order given. */
export function declaration(tag: string, fields: CField[]): string[] {
  return [`struct ${tag} {`, ...fields.map((f) => `    ${declare(f)}`), "};"];
}

export type StructSpec = { title: string; tag: string; fields: CField[] };

export const STRUCTS: StructSpec[] = [
  {
    title: "A reading",
    tag: "reading",
    fields: [
      { name: "flag", type: "char" },
      { name: "value", type: "double" },
      { name: "count", type: "short" },
    ],
  },
  {
    title: "A student",
    tag: "student",
    fields: [
      { name: "grade", type: "char" },
      { name: "score", type: "int" },
      { name: "name", type: "char", count: 10 },
      { name: "id", type: "long" },
    ],
  },
  {
    title: "A list node",
    tag: "node",
    fields: [
      { name: "value", type: "int" },
      { name: "next", type: "pointer", cType: "struct node *" },
      { name: "mark", type: "char" },
    ],
  },
];
