"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DIAGONAL_ROWS, flipDiagonal } from "@/lib/viz/discrete";
import { Label, Readout, Reading, Toggle } from "./controls";

const START: number[][] = [
  [0, 1, 1, 0, 1, 0],
  [1, 1, 0, 0, 1, 1],
  [0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 0],
  [0, 1, 0, 0, 1, 1],
  [1, 1, 1, 0, 0, 0],
];

const PLACES = Array.from({ length: DIAGONAL_ROWS }, (_, i) => i);

/**
 * The start of a list of infinite 0–1 sequences, six rows to six places,
 * with each bit switched by pressing it (pressed is 1). The diagonal bits
 * are bracketed,
 * and d, the diagonal flipped, is shown with the place where it differs
 * from each row. Putting d at the top of the list makes a new list, whose
 * own diagonal gives a new d that is still missing. Built for the lesson
 * on the sizes of infinite sets.
 */
export function DiagonalArgument() {
  const [rows, setRows] = useState<number[][]>(START);
  const d = flipDiagonal(rows);
  const flip = (r: number, c: number) =>
    setRows(rows.map((row, i) => (i === r ? row.map((bit, j) => (j === c ? 1 - bit : bit)) : row)));
  const prepend = () => setRows([d, ...rows.slice(0, DIAGONAL_ROWS - 1)]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>The list: row i is the sequence s_i, diagonal bits in brackets</Label>
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">
            Six sequences of 0s and 1s, each to six places; press a bit to switch it
          </caption>
          <thead>
            <tr>
              <th scope="col" className="w-10 py-1 text-left font-normal text-ink-faint">
                <span className="sr-only">Sequence</span>
              </th>
              {PLACES.map((j) => (
                <th key={j} scope="col" className="py-1 text-left font-normal text-ink-faint">
                  {j + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <th scope="row" className="py-0.5 pr-2 text-left font-normal text-ink-faint">
                  s{i + 1}
                </th>
                {row.map((bit, j) => (
                  <td key={j} className="py-0.5 pr-0.5">
                    <Toggle
                      on={bit === 1}
                      onClick={() => flip(i, j)}
                      label={`Place ${j + 1} of s${i + 1}: ${bit}${i === j ? ", on the diagonal" : ""}`}
                    >
                      {i === j ? `[${bit}]` : ` ${bit} `}
                    </Toggle>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="d">
          {d.join(" ")}
          {" …"}
        </Reading>
        {rows.map((row, i) => (
          <Reading key={i} label={`Not s${i + 1}`}>
            {`place ${i + 1}: s${i + 1} has ${row[i]}, d has ${d[i]}`}
          </Reading>
        ))}
      </Readout>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={prepend}>
          Put d at the top of the list
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setRows(START)}>
          Start again
        </Button>
      </div>
      <p className="text-small text-ink-secondary">
        d differs from every row at that row&apos;s own place on the diagonal, so it is nowhere in the list. Change any
        bit, or put d at the top of the list, and the new list has a new d that escapes it in the same way.
      </p>
    </div>
  );
}
