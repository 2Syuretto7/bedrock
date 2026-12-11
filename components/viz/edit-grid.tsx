"use client";

import { useState } from "react";
import {
  editPrinted,
  editProgram,
  editTable,
  editWords,
  fillOrder,
  type Pair,
  PAIRS,
  walkBack,
  WORDS,
} from "@/lib/viz/edit-grid";
import { Choice, CodeLines, Readout, Reading, Steps } from "./controls";

/**
 * The edit distance table between two words, filled one cell at a time
 * from the three cells above and to the left, then walked back from the
 * last cell to read off a shortest list of edits. Built for the lesson on
 * dynamic programming in two dimensions.
 */
export function EditGrid() {
  const [pair, setPair] = useState<Pair>("kitten to sitting");
  const [step, setStep] = useState(0);
  const [a, b] = WORDS[pair];
  const table = editTable(pair);
  const order = fillOrder(pair);
  const count = order.length + 2;
  const filled = Math.min(step, order.length);
  const walking = step >= order.length + 1;
  const done = new Set(order.slice(0, filled).map(([i, j]) => `${i},${j}`));
  const current = filled > 0 && !walking ? order[filled - 1] : null;
  const path = walking ? new Set(walkBack(pair).cells.map(([i, j]) => `${i},${j}`)) : new Set<string>();
  const edits = editWords(walkBack(pair).edits);
  const shown = (i: number, j: number) => i === 0 || j === 0 || done.has(`${i},${j}`);
  const isSource = (i: number, j: number) =>
    current !== null &&
    ((i === current[0] - 1 && j === current[1] - 1) ||
      (i === current[0] - 1 && j === current[1]) ||
      (i === current[0] && j === current[1] - 1));
  const columns = { gridTemplateColumns: `repeat(${b.length + 2}, minmax(0, 1fr))` };

  const describe = () => {
    if (walking)
      return `Walking back from the last cell: a diagonal step where the letters match keeps a letter, any other diagonal step changes one, a step up deletes and a step left inserts. The edits are ${edits.join(", ")}.`;
    if (current === null)
      return `The first row is the cost of making the first j letters of ${b} from nothing, j insertions; the first column is the cost of deleting the first i letters of ${a}.`;
    const [i, j] = current;
    const same = a[i - 1] === b[j - 1];
    return same
      ? `${a[i - 1]} and ${b[j - 1]} match, so the cell copies the one diagonally above: ${table[i][j]}.`
      : `${a[i - 1]} and ${b[j - 1]} differ, so the cell is 1 more than the least of the cell above (delete), to the left (insert) and diagonally above (change): 1 + min(${table[i - 1][j]}, ${table[i][j - 1]}, ${table[i - 1][j - 1]}) = ${table[i][j]}.`;
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Words"
        options={PAIRS}
        value={pair}
        onChange={(v) => {
          setPair(v);
          setStep(0);
        }}
      />
      <Steps step={step} count={count} onStep={setStep} />
      <div
        role="table"
        aria-label={`Edit distances from prefixes of ${a} to prefixes of ${b}`}
        className="flex flex-col"
      >
        <div role="row" className="grid" style={columns}>
          <span role="columnheader" className="py-1" />
          {["", ...b].map((ch, j) => (
            <span
              key={j}
              role="columnheader"
              className="py-1 text-center font-mono text-mono-label text-ink-faint uppercase"
            >
              {ch || "·"}
            </span>
          ))}
        </div>
        {table.map((row, i) => (
          <div key={i} role="row" className="grid" style={columns}>
            <span role="rowheader" className="py-1 text-center font-mono text-mono-label text-ink-faint uppercase">
              {i === 0 ? "·" : a[i - 1]}
            </span>
            {row.map((value, j) => {
              const key = `${i},${j}`;
              const isCurrent = current !== null && current[0] === i && current[1] === j;
              const onPath = path.has(key);
              return (
                <span
                  key={j}
                  role="cell"
                  aria-label={`${a.slice(0, i) || "nothing"} to ${b.slice(0, j) || "nothing"}: ${shown(i, j) ? value : "not filled yet"}${isCurrent ? ", just filled" : onPath ? ", on the path back" : ""}`}
                  className={`-mt-px -ml-px border py-1 text-center font-mono text-small ${
                    isCurrent || onPath
                      ? "border-active-ink bg-active-fill text-active-ink"
                      : isSource(i, j)
                        ? "border-ink text-ink"
                        : "border-hairline text-ink-secondary"
                  }`}
                >
                  {shown(i, j) ? value : ""}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {describe()}
      </p>
      <CodeLines lines={editProgram(pair)} label={`Edit distance from ${a} to ${b} as a program`} />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Cells filled">
          {filled} of {order.length}
        </Reading>
        <Reading label="Distance">{filled === order.length ? table[a.length][b.length] : "not yet"}</Reading>
        <Reading label="Prints">{walking ? editPrinted(pair).trim() : "not yet"}</Reading>
      </Readout>
      <p className="text-small text-ink-secondary">
        Row i and column j hold the fewest edits that turn the first i letters of {a} into the first j letters of {b}.
        The filled cell is the one just worked out, and the cells with a dark outline are the three it was worked out
        from. On the last step the filled cells are the path walked back from the answer.
      </p>
    </div>
  );
}
