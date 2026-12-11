"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

/**
 * The distributive law as area: a rectangle a high and b + c wide, cut
 * into a by b and a by c. Built for the lesson on the laws of arithmetic;
 * the three lengths are sliders.
 */
export function AreaModel() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(7);
  const [c, setC] = useState(3);
  const width = b + c;
  const cells = Array.from({ length: a * width }, (_, i) => i % width < b);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider code label="a, the height" value={a} min={1} max={8} onChange={setA} />
        <Slider code label="b, the first width" value={b} min={1} max={12} onChange={setB} />
        <Slider code label="c, the second width" value={c} min={1} max={12} onChange={setC} />
      </div>
      <figure
        className="flex flex-col gap-1"
        style={{ maxWidth: `${width * 28 + 24}px` }}
        aria-label={`A rectangle ${a} high and ${b} + ${c} wide, cut into ${a} by ${b} and ${a} by ${c}`}
        role="img"
      >
        <div className="ml-6 flex font-mono text-mono-label text-ink-faint">
          <span className="border-b border-hairline pb-1 text-center" style={{ flexGrow: b, flexBasis: 0 }}>
            {b}
          </span>
          <span className="border-b border-hairline pb-1 text-center" style={{ flexGrow: c, flexBasis: 0 }}>
            {c}
          </span>
        </div>
        <div className="flex">
          <span className="flex w-6 shrink-0 items-center font-mono text-mono-label text-ink-faint">{a}</span>
          <div
            className="grid min-w-0 flex-1 border-t border-l border-hairline"
            style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }}
          >
            {cells.map((first, i) => (
              <span
                key={i}
                className={`aspect-square border-r border-b border-hairline transition-colors duration-150 ease-standard ${
                  first ? "bg-link/40" : "bg-hairline"
                } ${i % width === b - 1 ? "border-r-ink" : ""}`}
              />
            ))}
          </div>
        </div>
      </figure>
      <Readout className="flex flex-col gap-1">
        <Reading label="Whole">{`${a} × (${b} + ${c}) = ${a} × ${width} = ${a * width}`}</Reading>
        <Reading label="Pieces">{`${a} × ${b} + ${a} × ${c} = ${a * b} + ${a * c} = ${a * b + a * c}`}</Reading>
        <span className="font-sans text-ink-secondary">
          The filled piece holds {a * b} squares and the grey one {a * c}: together, every square of the whole.
        </span>
      </Readout>
    </div>
  );
}
