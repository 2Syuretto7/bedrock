"use client";

import { useState } from "react";
import { num } from "@/lib/viz/graphs";
import { Choice, Readout, Reading, Slider } from "./controls";

const SIZE = 260;
const PAD = 20;

type Arrangement = "Tilted square" | "Two squares";
const ARRANGEMENTS: readonly Arrangement[] = ["Tilted square", "Two squares"];

/**
 * The rearrangement proof of Pythagoras' theorem. Four copies of a
 * right-angled triangle with shorter sides a and b sit inside a square of
 * side a + b. Placed one way, they leave a tilted square on the longest
 * side, c²; moved, they leave two squares, a² and b². The four triangles
 * cover the same area both times, so what they leave is the same: c² = a² +
 * b². Built for the lesson on Pythagoras' theorem.
 */
export function SquaresOnSides() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [arrangement, setArrangement] = useState<Arrangement>("Tilted square");
  const S = a + b;
  const u = (SIZE - 2 * PAD) / S;
  const p = (x: number, y: number) => `${PAD + x * u},${PAD + y * u}`;
  const poly = (...pts: [number, number][]) => pts.map(([x, y]) => p(x, y)).join(" ");
  const tilted = arrangement === "Tilted square";

  // The four triangles, each with sides a and b at its right angle, and the squares they leave uncovered.
  const triangles: [number, number][][] = tilted
    ? [
        [
          [0, 0],
          [a, 0],
          [0, b],
        ],
        [
          [S, 0],
          [S, a],
          [a, 0],
        ],
        [
          [S, S],
          [b, S],
          [S, a],
        ],
        [
          [0, S],
          [0, b],
          [b, S],
        ],
      ]
    : [
        [
          [a, 0],
          [S, 0],
          [S, a],
        ],
        [
          [a, 0],
          [a, a],
          [S, a],
        ],
        [
          [0, a],
          [a, a],
          [0, S],
        ],
        [
          [a, a],
          [a, S],
          [0, S],
        ],
      ];
  const squares: [number, number][][] = tilted
    ? [
        [
          [a, 0],
          [S, a],
          [b, S],
          [0, b],
        ],
      ]
    : [
        [
          [0, 0],
          [a, 0],
          [a, a],
          [0, a],
        ],
        [
          [a, a],
          [S, a],
          [S, S],
          [a, S],
        ],
      ];
  const c2 = a * a + b * b;
  const c = Math.sqrt(c2);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="Side a" value={a} min={1} max={8} onChange={setA} />
        <Slider code label="Side b" value={b} min={1} max={8} onChange={setB} />
      </div>
      <Choice label="Arrangement" options={ARRANGEMENTS} value={arrangement} onChange={setArrangement} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={
            tilted
              ? `A square of side ${S} holding four right-angled triangles with sides ${a} and ${b}, which leave a tilted square uncovered in the middle.`
              : `A square of side ${S} holding four right-angled triangles with sides ${a} and ${b}, paired into two rectangles, which leave a square of side ${a} and a square of side ${b} uncovered.`
          }
          className="w-full max-w-[260px]"
        >
          {squares.map((sq, k) => (
            <polygon key={`s${k}`} points={poly(...sq)} className="fill-active-fill stroke-ink" strokeWidth={2} />
          ))}
          {triangles.map((t, k) => (
            <polygon key={`t${k}`} points={poly(...t)} className="fill-raised stroke-ink-secondary" strokeWidth={1} />
          ))}
          <rect x={PAD} y={PAD} width={S * u} height={S * u} className="fill-none stroke-ink" strokeWidth={2} />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Whole square">{`(${a} + ${b})² = ${S * S}`}</Reading>
          <Reading label="Four triangles">{`4 × ½ × ${a} × ${b} = ${2 * a * b}`}</Reading>
          <Reading label="Left uncovered">{`${S * S} − ${2 * a * b} = ${c2}`}</Reading>
          <Reading label={tilted ? "Which is c²" : "Which is a² + b²"}>
            {tilted ? `c² = ${c2}, so c ${Number.isInteger(c) ? "=" : "≈"} ${num(c)}` : `${a * a} + ${b * b} = ${c2}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {tilted
          ? `The four unshaded triangles sit in the corners, and the shaded tilted square in the middle has the triangle's longest side, c, for each side: its area is c². Switch the arrangement to move the triangles.`
          : `The same four unshaded triangles now pair up into two rectangles, ${a} by ${b}, and leave two shaded squares, of sides ${a} and ${b}: their areas are a² = ${a * a} and b² = ${b * b}. The triangles cover the same area both ways, so what they leave is the same: a² + b² = c².`}
      </p>
    </div>
  );
}
