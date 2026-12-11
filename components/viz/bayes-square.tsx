"use client";

import { useState } from "react";
import { Readout, Reading, Slider } from "./controls";

const WIDTH = 320;
const HEIGHT = 210;
const PAD = 20;
const SIDE = HEIGHT - 2 * PAD - 14;

/** A probability to 3 decimal places, with any trailing zeros dropped. */
const three = (x: number) => String(Math.round(x * 1000) / 1000);
/** A whole number of per cent as a decimal. */
const dec = (percent: number) => String(percent / 100);

/**
 * Bayes' theorem as areas. The square is every outcome; a column on the left
 * is the cause H, as wide as its prior chance, and the rest is not H. In each
 * column the evidence E fills a share as tall as its chance given that cause,
 * so the filled area is P(E), the law of total probability, and the chance of
 * H given E is the part of the filled area in the H column. Sliders set the
 * three chances. Built for the lesson on Bayes' theorem.
 */
export function BayesSquare() {
  const [prior, setPrior] = useState(10);
  const [ifCause, setIfCause] = useState(90);
  const [ifNot, setIfNot] = useState(10);
  const both = (prior * ifCause) / 10000;
  const other = ((100 - prior) * ifNot) / 10000;
  const evidence = both + other;
  const posterior = evidence > 0 ? both / evidence : null;

  const left = PAD + (WIDTH - 2 * PAD - SIDE * 1.6) / 2;
  const width = SIDE * 1.6;
  const split = left + (prior / 100) * width;
  const bottom = PAD + SIDE;
  const tall = (percent: number) => (percent / 100) * SIDE;
  const labelH = Math.max(left + 8, (left + split) / 2);
  const labelNot = Math.min(left + width - 18, (split + left + width) / 2);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Prior P(H)" value={prior} min={1} max={99} onChange={setPrior} display={dec(prior)} />
        <Slider label="P(E given H)" value={ifCause} min={0} max={100} onChange={setIfCause} display={dec(ifCause)} />
        <Slider label="P(E given not H)" value={ifNot} min={0} max={100} onChange={setIfNot} display={dec(ifNot)} />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`A rectangle of all outcomes. The column for H is ${dec(prior)} of its width and the column for not H the rest. The evidence fills ${dec(ifCause)} of the H column and ${dec(ifNot)} of the not H column, ${three(evidence)} of the rectangle in all.`}
          className="w-full max-w-[320px]"
        >
          <rect
            x={left}
            y={PAD}
            width={width}
            height={SIDE}
            className="fill-none stroke-ink-secondary"
            strokeWidth={1}
          />
          <rect
            x={left}
            y={bottom - tall(ifCause)}
            width={split - left}
            height={tall(ifCause)}
            className="fill-link stroke-link"
            strokeWidth={1}
          />
          <rect
            x={split}
            y={bottom - tall(ifNot)}
            width={left + width - split}
            height={tall(ifNot)}
            className="fill-ink-faint stroke-ink-secondary"
            strokeWidth={1}
          />
          <line x1={split} y1={PAD} x2={split} y2={bottom} className="stroke-ink" strokeWidth={1.5} />
          <text x={labelH} y={HEIGHT - 8} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            H
          </text>
          <text x={labelNot} y={HEIGHT - 8} textAnchor="middle" className="fill-ink font-mono text-mono-label">
            not H
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="H and E">{`${dec(prior)} × ${dec(ifCause)} = ${three(both)}`}</Reading>
          <Reading label="Not H and E">{`${dec(100 - prior)} × ${dec(ifNot)} = ${three(other)}`}</Reading>
          <Reading label="P(E)">{`${three(both)} + ${three(other)} = ${three(evidence)}`}</Reading>
          <Reading label="P(H given E)">
            {posterior === null
              ? "no evidence to condition on"
              : `${three(both)} ÷ ${three(evidence)} = ${three(posterior)}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {posterior === null
          ? "With both chances of the evidence at 0, E never happens, and there is nothing to condition on."
          : `The filled part of the square, cyan in the H column and grey in the other, is every way the evidence can happen: ${three(evidence)} in all. Told that E happened, only the filled part is left, and the cyan share of it, ${three(posterior)}, is the chance of H now, against ${dec(prior)} before.`}
      </p>
    </div>
  );
}
