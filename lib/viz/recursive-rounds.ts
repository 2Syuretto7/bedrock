import type { Cell } from "@/components/viz/data-rows";

/**
 * A recursive query over a family of models, a round at a time.
 * `tests/unit/viz-sql.test.ts` runs the same query in SQLite and Postgres.
 */

export type Model = { id: number; parent_id: number | null; name: string };
export const MODELS: Model[] = [
  { id: 1, parent_id: null, name: "base" },
  { id: 2, parent_id: 1, name: "chat" },
  { id: 3, parent_id: 1, name: "code" },
  { id: 4, parent_id: 2, name: "chat-v2" },
  { id: 5, parent_id: 4, name: "chat-safe" },
  { id: 6, parent_id: 3, name: "code-mini" },
];

export const WAYS = ["made from it", "it was made from"] as const;
export type Way = (typeof WAYS)[number];

export const recursiveSql = (start: string, way: Way) =>
  `WITH RECURSIVE family AS (
  SELECT id, parent_id, name, 0 AS depth
  FROM models WHERE name = '${start}'
  UNION ALL
  SELECT m.id, m.parent_id, m.name, f.depth + 1
  FROM family AS f
  JOIN models AS m ON ${way === "made from it" ? "m.parent_id = f.id" : "m.id = f.parent_id"}
)
SELECT * FROM family;`;

/** The rows each round makes; the last round makes none, which is what ends it. */
export function rounds(start: string, way: Way): Model[][] {
  const made: Model[][] = [MODELS.filter((m) => m.name === start)];
  while (made.at(-1)!.length > 0) {
    const last = made.at(-1)!;
    made.push(
      MODELS.filter((m) =>
        last.some((f) =>
          way === "made from it" ? m.parent_id === f.id : f.parent_id !== null && m.id === f.parent_id,
        ),
      ),
    );
  }
  return made;
}

export const cells = (m: Model, depth: number): Cell[] => [m.id, m.parent_id, m.name, depth];
