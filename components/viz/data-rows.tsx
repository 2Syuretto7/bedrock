"use client";

import { Label } from "./controls";

export type Cell = string | number | null;

export type DataRow = {
  key: string;
  cells: readonly Cell[];
  /** In: filled, part of what is being looked at. Out: faint, left behind. */
  state?: "in" | "out";
  /** What is said of the row, in the last column. */
  note?: string;
};

/**
 * A table of a database, or the rows of a query, as the visuals of Databases
 * and SQL show them: numbers to the right, NULL faint, and rows that are in
 * or out both filled or faint and said so in words. Wider than a phone, it
 * scrolls on its own.
 */
export function DataRows({
  name,
  columns,
  rows,
  noteLabel,
  empty = "No rows",
  gaps = [],
}: {
  name: string;
  columns: readonly string[];
  rows: readonly DataRow[];
  /** The heading of the last column, when rows have notes. */
  noteLabel?: string;
  empty?: string;
  /** Rows, from 0, with a rule above them, as where a new group begins. */
  gaps?: readonly number[];
}) {
  const numeric = columns.map((_, i) => rows.some((row) => typeof row.cells[i] === "number"));
  const width = columns.length + (noteLabel ? 1 : 0);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label code>{name}</Label>
      <div role="region" aria-label={name} tabIndex={0} className="overflow-x-auto border border-hairline">
        <table className="w-full font-mono text-small">
          <thead>
            <tr className="border-b border-hairline">
              {columns.map((column, i) => (
                <th
                  key={column}
                  scope="col"
                  className={`px-3 py-1.5 font-normal whitespace-nowrap text-ink-faint ${numeric[i] ? "text-right" : "text-left"}`}
                >
                  {column}
                </th>
              ))}
              {noteLabel ? (
                <th scope="col" className="px-3 py-1.5 text-left font-normal whitespace-nowrap text-ink-faint">
                  {noteLabel}
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={width} className="px-3 py-1.5 text-ink-faint">
                  {empty}
                </td>
              </tr>
            ) : null}
            {rows.map((row, at) => (
              <tr
                key={row.key}
                data-state={row.state}
                className={`transition-colors duration-150 ease-standard ${
                  row.state === "in"
                    ? "bg-active-fill text-active-ink"
                    : row.state === "out"
                      ? "text-ink-faint"
                      : "text-ink"
                } ${gaps.includes(at) ? "border-t border-hairline" : ""}`}
              >
                {row.cells.map((cell, i) => (
                  <td
                    key={columns[i]}
                    className={`px-3 py-1 whitespace-nowrap ${numeric[i] ? "text-right" : "text-left"} ${
                      cell === null && row.state !== "in" ? "text-ink-faint" : ""
                    }`}
                  >
                    {cell === null ? "NULL" : String(cell)}
                  </td>
                ))}
                {noteLabel ? <td className="px-3 py-1 text-left whitespace-nowrap">{row.note ?? ""}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
