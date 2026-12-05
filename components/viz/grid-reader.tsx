"use client";

import { useState } from "react";
import { GRID, gridRead, listText } from "@/lib/viz/collections";
import { Readout, Reading, Slider } from "./controls";

const ROWS = GRID.length;
const COLS = GRID[0].length;

// Python's own minus sign, a hyphen, since the readings are code.
const signed = (n: number) => String(n);

/**
 * A list of lists drawn as the table it stands for, indexed twice: the
 * first index picks a row, which is itself a list, and the second picks an
 * item of that row. Negative indexes count from the end, as for any list.
 * A column is not one of the lists, so it is gathered with a comprehension.
 * Built for the lesson on tuples and nested data.
 */
export function GridReader() {
  const [r, setR] = useState(1);
  const [c, setC] = useState(2);
  const { ri, ci, row, cell, column, rowSum } = gridRead(r, c);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Slider label="r" code value={r} min={-ROWS} max={ROWS - 1} display={signed(r)} onChange={setR} />
        <Slider label="c" code value={c} min={-COLS} max={COLS - 1} display={signed(c)} onChange={setC} />
      </div>
      <p className="font-mono text-small break-all text-ink">{`grid = [${GRID.map((x) => listText(x)).join(", ")}]`}</p>
      <div className="overflow-x-auto">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">
            The grid as a table, with row {ri} and column {ci} marked
          </caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-1 font-normal text-ink-faint" />
              {GRID[0].map((_, j) => (
                <th key={j} scope="col" className={`px-3 py-1 font-normal ${j === ci ? "text-ink" : "text-ink-faint"}`}>
                  {j}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRID.map((cells, i) => (
              <tr key={i}>
                <th scope="row" className={`px-2 py-1 font-normal ${i === ri ? "text-ink" : "text-ink-faint"}`}>
                  {i}
                </th>
                {cells.map((v, j) => {
                  const here = i === ri && j === ci;
                  const inRow = i === ri;
                  const inColumn = j === ci;
                  return (
                    <td
                      key={j}
                      className={`border px-3 py-1 text-center ${
                        here
                          ? "border-active-ink bg-active-fill text-active-ink"
                          : inRow || inColumn
                            ? "border-ink-secondary text-ink"
                            : "border-hairline text-ink-faint"
                      }`}
                    >
                      {v}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label={`grid[${signed(r)}]`} code>
          {listText(row)}
        </Reading>
        <Reading label={`grid[${signed(r)}][${signed(c)}]`} code>
          {String(cell)}
        </Reading>
        <Reading label={`[row[${signed(c)}] for row in grid]`} code>
          {listText(column)}
        </Reading>
        <Reading label={`sum(grid[${signed(r)}])`} code>
          {String(rowSum)}
        </Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`grid[${signed(r)}] is row ${ri}, a list of its own${r < 0 ? `, counted from the end` : ""}. Indexing that row again with [${signed(c)}] picks item ${ci} of it, ${cell}, filled. Column ${ci} is not one of the lists, so the comprehension takes item ${ci} from each row to gather it. The row and the column are outlined.`}
      </p>
    </div>
  );
}
