/**
 * An index of 27 rows as a B-tree of small pages, and the pages read to find
 * a value in it or in the table itself.
 */

const EACH = 3;
/** The days in the table: 3, 6, 9 and so on, up to 81. */
const DAYS = Array.from({ length: EACH ** 3 }, (_, i) => (i + 1) * 3);

const pages = <T>(xs: T[]): T[][] =>
  Array.from({ length: Math.ceil(xs.length / EACH) }, (_, i) => xs.slice(i * EACH, (i + 1) * EACH));

/** The last level: every day in order, three to a page. */
export const LEAVES = pages(DAYS);
/** A page above holds the first day of each of the three pages under it. */
export const INNER = pages(LEAVES.map((leaf) => leaf[0]));
export const ROOT = INNER.map((page) => page[0]);
/** The table's own pages: the same days, in the order the rows came. */
export const TABLE = pages(DAYS.map((_, i) => DAYS[(i * 10 + 4) % DAYS.length]));

/** Which of a page's children to go to: the last that begins at or before the value. */
const child = (page: number[], day: number) =>
  Math.max(
    0,
    page.findLastIndex((first) => first <= day),
  );

export type Path = { inner: number; leaf: number; found: boolean; table: number | null };

/** The way down the index to a day, and the table's page that has its row. */
export function search(day: number): Path {
  const inner = child(ROOT, day);
  const leaf = inner * EACH + child(INNER[inner], day);
  const found = LEAVES[leaf].includes(day);
  return { inner, leaf, found, table: found ? TABLE.findIndex((page) => page.includes(day)) : null };
}

/** Keys on a page of a real index, and rows on a page of a real table, near enough. */
export const KEYS_A_PAGE = 200;
export const ROWS_A_PAGE = 100;

/** The pages read to find one row among so many: down the index and once into the table, or all of the table. */
export function realPages(rows: number): { index: number; scan: number } {
  let levels = 1;
  while (KEYS_A_PAGE ** levels < rows) levels++;
  return { index: levels + 1, scan: Math.ceil(rows / ROWS_A_PAGE) };
}
