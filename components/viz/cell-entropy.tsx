"use client";

import { useState } from "react";
import { CELL_DENSITIES, CELL_MOST, CELL_NAMES, cellView, inBits, show, type CellDensity } from "@/lib/viz/information";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 180;
const PAD = 22;

/**
 * A density cut into cells of width 1/2ᵏ, and the entropy of which cell a
 * draw falls in. Each halving of the cells adds one bit, for ever; what is
 * left when those k bits are taken away settles at the density's own
 * number, its differential entropy, which may be negative. Built for the
 * lesson on continuous variables.
 */
export function CellEntropy() {
  const [name, setName] = useState<CellDensity>("Normal, σ = 1");
  const [k, setK] = useState(1);
  const at = cellView(name, k);
  const { from, to, top } = CELL_DENSITIES[name];
  const x = (v: number) => PAD + ((v - from) / (to - from)) * (WIDTH - 2 * PAD);
  const y = (d: number) => HEIGHT - PAD - (d / top) * (HEIGHT - 2 * PAD);
  const drawn = at.cells.filter((c) => c.x >= from - 1e-9 && c.x + at.width <= to + 1e-9 && c.p > 0);
  const outline = drawn
    .map((c) => {
      const height = y(c.p / at.width);
      return `M${x(c.x).toFixed(2)},${y(0)} V${height.toFixed(2)} H${x(c.x + at.width).toFixed(2)} V${y(0)}`;
    })
    .join(" ");
  const widthText = k === 0 ? "1" : `1/${2 ** k}`;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Density" options={CELL_NAMES} value={name} onChange={setName} />
      <Slider label="Halvings, k" value={k} min={0} max={CELL_MOST} onChange={setK} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The density ${name} cut into cells ${widthText} wide, each drawn as a block whose area is the chance of a draw falling in it.`}
          className="w-full max-w-[360px]"
        >
          <path d={outline} className="fill-link stroke-link" fillOpacity={0.25} strokeWidth={k > 4 ? 0.5 : 1} />
          <line x1={PAD} y1={y(0)} x2={WIDTH - PAD} y2={y(0)} className="stroke-ink-faint" />
          {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((v) => (
            <text
              key={v}
              x={x(v)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {show(v)}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Width of a cell">{widthText}</Reading>
          <Reading label="Entropy of the cell">{inBits(at.entropy)}</Reading>
          <Reading label="Less k">{inBits(at.left)}</Reading>
          <Reading code label="h(X)">
            {inBits(at.h)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Naming the cell takes ${inBits(at.entropy)} on average. Of those, ${k} ${k === 1 ? "pays" : "pay"} for cells ${widthText} wide, and ${show(at.left)} are left. `}
        {k === CELL_MOST
          ? "That is as good as h(X), the density's own number."
          : "Halve the cells again: the entropy grows by about 1, and what is left moves towards h(X)."}
      </p>
    </div>
  );
}
