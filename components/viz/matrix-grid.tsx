"use client";

/**
 * A matrix as the lessons' visuals draw it: mono entries in a grid between
 * two brackets drawn as hairlines, with an optional bar before the last
 * column of an augmented matrix [A | b], or before any column given as
 * `split`, as in [A | I]. A marked entry is filled and says
 * why in words for screen readers, so nothing is told by colour alone.
 */
export function MatrixGrid({
  rows,
  label,
  augmented = false,
  marked = null,
  why = "marked",
  split,
}: {
  rows: string[][];
  label: string;
  augmented?: boolean;
  /** The row and column of an entry to mark, such as a pivot. */
  marked?: [number, number] | null;
  why?: string;
  /** Draw the bar before this column, counting from 0. */
  split?: number;
}) {
  const columns = rows[0]?.length ?? 0;
  const barAt = split ?? (augmented ? columns - 1 : null);
  return (
    <div
      role="table"
      aria-label={label}
      className="inline-grid w-fit border-x border-ink-secondary px-1 font-mono text-small text-ink"
      style={{ gridTemplateColumns: `repeat(${columns}, auto)` }}
    >
      {rows.map((row, i) => (
        <div key={i} role="row" className="contents">
          {row.map((entry, j) => {
            const on = marked !== null && marked[0] === i && marked[1] === j;
            const bar = j === barAt;
            return (
              <span
                key={j}
                role="cell"
                className={`px-2 py-0.5 text-right whitespace-nowrap ${bar ? "border-l border-ink-faint" : ""} ${
                  on ? "bg-active-fill text-active-ink" : ""
                }`}
              >
                {entry}
                {on ? <span className="sr-only"> ({why})</span> : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
