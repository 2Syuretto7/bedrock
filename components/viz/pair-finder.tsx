"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

type Pair = {
  first: {
    text: string;
    holds: (x: number, y: number) => boolean;
    left: (x: number, y: number) => number;
    right: number;
  };
  second: {
    text: string;
    holds: (x: number, y: number) => boolean;
    left: (x: number, y: number) => number;
    right: number;
  };
  about: string;
};

const eq = (text: string, left: (x: number, y: number) => number, right: number) => ({
  text,
  left,
  right,
  holds: (x: number, y: number) => left(x, y) === right,
});

const PAIRS: Record<string, Pair> = {
  "x + y = 8 and x − y = 2": {
    first: eq("x + y = 8", (x, y) => x + y, 8),
    second: eq("x − y = 2", (x, y) => x - y, 2),
    about:
      "Each equation alone has many whole-number solutions, in a line across the grid. The lines cross once, at (5, 3): the one pair that solves both.",
  },
  "2x + y = 10 and x + 3y = 15": {
    first: eq("2x + y = 10", (x, y) => 2 * x + y, 10),
    second: eq("x + 3y = 15", (x, y) => x + 3 * y, 15),
    about: "The first equation's pairs fall steeply and the second's gently. They meet once, at (3, 4).",
  },
  "x + y = 5 and 2x + 2y = 7": {
    first: eq("x + y = 5", (x, y) => x + y, 5),
    second: eq("2x + 2y = 7", (x, y) => 2 * x + 2 * y, 7),
    about: "No pair solves both. If x + y = 5 then 2x + 2y = 10, never 7: the two equations contradict each other.",
  },
  "x + 2y = 8 and 2x + 4y = 16": {
    first: eq("x + 2y = 8", (x, y) => x + 2 * y, 8),
    second: eq("2x + 4y = 16", (x, y) => 2 * x + 4 * y, 16),
    about:
      "The second equation is the first doubled, so every pair that solves one solves the other: infinitely many solutions, not one.",
  },
};
type Name = keyof typeof PAIRS;
const NAMES = Object.keys(PAIRS) as Name[];
const N = 11;
const CELL = 26;

/**
 * A pair of equations as a grid of whole-number pairs: each cell is marked
 * with the equations it satisfies, so a pair's solution is where the marks
 * meet. Sliders try one pair at a time. Built for the lesson on
 * simultaneous equations.
 */
export function PairFinder() {
  const [x, setX] = useState(2);
  const [y, setY] = useState(6);
  const [name, setName] = useState<Name>(NAMES[0]);
  const { first, second, about } = PAIRS[name];
  const one = first.holds(x, y);
  const two = second.holds(x, y);
  const size = N * CELL;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="x" value={x} min={0} max={10} onChange={setX} />
        <Slider code label="y" value={y} min={0} max={10} onChange={setY} />
      </div>
      <Choice label="Equations" options={NAMES} value={name} onChange={setName} />
      <svg
        viewBox={`-24 -4 ${size + 28} ${size + 26}`}
        role="img"
        aria-label={`A grid of whole-number pairs, x from 0 to 10 across and y from 0 to 10 up. Cells marked 1 solve ${first.text}, cells marked 2 solve ${second.text}, and cells marked 1,2 solve both.`}
        className="w-full max-w-[340px] text-ink-faint"
      >
        {Array.from({ length: N }, (_, k) => (
          <g key={k}>
            <text
              x={k * CELL + CELL / 2}
              y={size + 16}
              textAnchor="middle"
              className="fill-current font-mono text-mono-label"
            >
              {k}
            </text>
            <text
              x={-10}
              y={(N - 1 - k) * CELL + CELL / 2 + 4}
              textAnchor="middle"
              className="fill-current font-mono text-mono-label"
            >
              {k}
            </text>
          </g>
        ))}
        {Array.from({ length: N * N }, (_, k) => {
          const [cx, cy] = [k % N, Math.floor(k / N)];
          const marks = [first.holds(cx, cy) ? "1" : "", second.holds(cx, cy) ? "2" : ""].filter(Boolean).join(",");
          const here = cx === x && cy === y;
          const both = marks === "1,2";
          return (
            <g key={k}>
              <rect
                x={cx * CELL + 0.5}
                y={(N - 1 - cy) * CELL + 0.5}
                width={CELL}
                height={CELL}
                stroke="currentColor"
                className={both ? "fill-current text-link" : "fill-none"}
              />
              {here ? (
                <rect
                  x={cx * CELL + 2.5}
                  y={(N - 1 - cy) * CELL + 2.5}
                  width={CELL - 4}
                  height={CELL - 4}
                  className="fill-none stroke-ink"
                  strokeWidth={1.5}
                />
              ) : null}
              {marks ? (
                <text
                  x={cx * CELL + CELL / 2}
                  y={(N - 1 - cy) * CELL + CELL / 2 + 4}
                  textAnchor="middle"
                  className={`font-mono text-mono-label ${both ? "fill-canvas" : "fill-ink"}`}
                >
                  {marks}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <Readout className="flex flex-col gap-1">
        <Reading label="First">{`${first.text}: at (${x}, ${y}) the left side is ${first.left(x, y)}, so it ${one ? "holds" : "does not hold"}`}</Reading>
        <Reading label="Second">{`${second.text}: at (${x}, ${y}) the left side is ${second.left(x, y)}, so it ${two ? "holds" : "does not hold"}`}</Reading>
        <span className="font-sans text-ink-secondary">
          {one && two
            ? `(${x}, ${y}) solves both: it is a solution of the pair.`
            : one || two
              ? `(${x}, ${y}) solves one equation but not the other.`
              : `(${x}, ${y}) solves neither.`}
        </span>
      </Readout>
      <p className="text-small text-ink-secondary">
        A cell marked 1 solves the first equation, 2 the second, and a filled cell marked 1,2 solves both. The outlined
        cell is the pair the sliders choose. {about}
      </p>
    </div>
  );
}
