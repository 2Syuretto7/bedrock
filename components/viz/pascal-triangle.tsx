"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const ROWS = 8;

/** Rows 0 to n of Pascal's triangle, each made from the one above it. */
function triangle(n: number): number[][] {
  const rows = [[1]];
  for (let r = 1; r <= n; r++) {
    const above = rows[r - 1];
    rows.push(Array.from({ length: r + 1 }, (_, k) => (above[k - 1] ?? 0) + (above[k] ?? 0)));
  }
  return rows;
}

/**
 * Pascal's triangle down to row n, with one entry, C(n, k), filled and the
 * two entries above it that add to make it outlined. The readout gives the
 * sum, the same number by the factorial formula, and the total of the row.
 * Built for the lesson on choosing.
 */
export function PascalTriangle() {
  const [n, setN] = useState(5);
  const [k, setK] = useState(2);
  const col = Math.min(k, n);
  const rows = triangle(n);
  const value = rows[n][col];
  const left = col > 0 ? rows[n - 1][col - 1] : null;
  const right = col < n ? rows[n - 1][col] : null;
  const total = 2 ** n;

  const role = (r: number, c: number) =>
    r === n && c === col ? "here" : r === n - 1 && (c === col - 1 || c === col) ? "parent" : "other";

  return (
    <div className="flex flex-col gap-4">
      <Slider
        code
        label="n, the row"
        value={n}
        min={1}
        max={ROWS}
        onChange={(v) => {
          setN(v);
          setK((was) => Math.min(was, v));
        }}
      />
      <Slider code label="k, the place in the row" value={col} min={0} max={n} onChange={setK} />
      <div className="overflow-x-auto">
        <table className="mx-auto border-collapse font-mono text-small">
          <caption className="sr-only">{`Pascal's triangle, rows 0 to ${n}`}</caption>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                <th scope="row" className="pr-2 text-right font-normal text-ink-faint">
                  {r}
                </th>
                <td>
                  <div className="flex justify-center gap-px">
                    {row.map((x, c) => {
                      const kind = role(r, c);
                      return (
                        <span
                          key={c}
                          className={`w-7 shrink-0 border py-1 text-center ${
                            kind === "here"
                              ? "border-active-ink bg-active-fill text-active-ink"
                              : kind === "parent"
                                ? "border-ink text-ink"
                                : "border-transparent text-ink-secondary"
                          }`}
                        >
                          {x}
                        </span>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="By the rule">
          {left !== null && right !== null
            ? `C(${n}, ${col}) = C(${n - 1}, ${col - 1}) + C(${n - 1}, ${col}) = ${left} + ${right} = ${value}`
            : `C(${n}, ${col}) = 1, at the edge of the row`}
        </Reading>
        <Reading label="By factorials">{`${n}! ÷ (${col}! × ${n - col}!) = ${value}`}</Reading>
        <Reading label="Row total">{`${rows[n].join(" + ")} = 2^${n} = ${total}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Row ${n} lists the number of ways to choose ${n === 1 ? "0 or 1 thing" : n === 2 ? "0, 1 or 2 things" : `0, 1, 2 and so on up to ${n} things`} from ${n}. The filled number is C(${n}, ${col}), the ways to choose ${col} of ${n}. `}
        {left !== null && right !== null
          ? `The two outlined numbers above it, ${left} and ${right}, add up to it: the choices that take one particular thing, and those that leave it out.`
          : `It sits at the edge of the row, where there is only one way: choose nothing, or choose everything.`}
        {` The row adds up to ${total}, which is 2^${n}.`}
      </p>
    </div>
  );
}
