"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const X = 64; // how long x is drawn
const UNIT = 10; // how long 1 is drawn

/**
 * Expanding two brackets as area: a rectangle px + a wide and x + b high,
 * cut into its pieces, x² squares, x strips and a block of ones. The pieces
 * are the terms of the expansion, and a value for x checks it. Built for the
 * lesson on brackets.
 */
export function ExpandGrid() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(5);
  const [p, setP] = useState<1 | 2 | 3>(1);
  const [x, setX] = useState(4);
  const lead = p === 1 ? "x" : `${p}x`;
  const middle = a + p * b;
  const width = p * X + a * UNIT;
  const height = X + b * UNIT;
  const columns = [
    ...Array.from({ length: p }, (_, k) => ({ at: k * X, w: X, label: "x" })),
    { at: p * X, w: a * UNIT, label: String(a) },
  ];
  const rows = [
    { at: 0, h: X, label: "x" },
    { at: X, h: b * UNIT, label: String(b) },
  ];
  const piece = (col: (typeof columns)[number], row: (typeof rows)[number]) =>
    col.label === "x" && row.label === "x"
      ? "x²"
      : col.label === "x"
        ? `${row.label}x`
        : row.label === "x"
          ? `${col.label}x`
          : String(Number(col.label) * Number(row.label));
  const expanded = `${p === 1 ? "" : p}x² + ${middle}x + ${a * b}`;
  const left = (p * x + a) * (x + b);
  const right = p * x * x + middle * x + a * b;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="a" value={a} min={1} max={9} onChange={setA} />
        <Slider code label="b" value={b} min={1} max={9} onChange={setB} />
      </div>
      <Choice
        label="First bracket"
        options={[1, 2, 3] as const}
        value={p}
        onChange={setP}
        render={(k) => `(${k === 1 ? "" : k}x + a)`}
      />
      <svg
        viewBox={`-22 -22 ${width + 30} ${height + 30}`}
        role="img"
        aria-label={`A rectangle ${lead} + ${a} wide and x + ${b} high, cut into ${p} x² square${p === 1 ? "" : "s"}, ${p} strip${p === 1 ? "" : "s"} of ${b}x, a strip of ${a}x and a block of ${a * b}.`}
        className="w-full max-w-[440px] text-ink-faint"
      >
        {columns.map((col, k) => (
          <text
            key={`c${k}`}
            x={col.at + col.w / 2}
            y={-8}
            textAnchor="middle"
            className="fill-current font-mono text-mono-label"
          >
            {col.label}
          </text>
        ))}
        {rows.map((row, k) => (
          <text
            key={`r${k}`}
            x={-10}
            y={row.at + row.h / 2 + 4}
            textAnchor="middle"
            className="fill-current font-mono text-mono-label"
          >
            {row.label}
          </text>
        ))}
        {rows.map((row, r) =>
          columns.map((col, c) => {
            const name = piece(col, row);
            const square = name === "x²";
            const ones = !/x/.test(name);
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={col.at + 0.5}
                  y={row.at + 0.5}
                  width={col.w}
                  height={row.h}
                  stroke="currentColor"
                  className={square ? "fill-current text-link" : ones ? "fill-none" : "fill-current text-hairline"}
                />
                {col.w >= 18 && row.h >= 14 ? (
                  <text
                    x={col.at + col.w / 2}
                    y={row.at + row.h / 2 + 4}
                    textAnchor="middle"
                    className={`font-mono text-mono-label ${square ? "fill-canvas" : "fill-ink"}`}
                  >
                    {name}
                  </text>
                ) : null}
              </g>
            );
          }),
        )}
      </svg>
      <Readout className="flex flex-col gap-1">
        <Reading label="Pieces">{`${p === 1 ? "" : `${p} × `}x² + ${a}x + ${p === 1 ? "" : `${p} × `}${b}x + ${a * b}`}</Reading>
        <Reading label="Expanded">{`(${lead} + ${a})(x + ${b}) = ${expanded}`}</Reading>
      </Readout>
      <Slider code label="Check with x" value={x} min={1} max={10} onChange={setX} />
      <Readout className="flex flex-col gap-1">
        <Reading label="Brackets">{`(${p === 1 ? "" : `${p} × `}${x} + ${a}) × (${x} + ${b}) = ${p * x + a} × ${x + b} = ${left}`}</Reading>
        <Reading label="Expanded">{`${p === 1 ? "" : `${p} × `}${x * x} + ${middle} × ${x} + ${a * b} = ${right}`}</Reading>
      </Readout>
      <p className="text-small text-ink-secondary">
        The filled squares are x², the grey strips are x times a number, and the open block is a number times a number.
        Every term of the first bracket meets every term of the second once, so there are {(p + 1) * 2} pieces, and the
        strips that are x times a number combine into {middle}x.
      </p>
    </div>
  );
}
