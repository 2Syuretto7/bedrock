"use client";

import { useState } from "react";
import { SUM_LAW_NAMES, convolution, show, sumRange } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 170;
const PAD = 24;

/**
 * Two independent variables, X and Y, each chosen from a few laws on whole
 * numbers, and the law of their sum S = X + Y as bars. A slider picks a
 * total s: its bar is filled, and the readout lists the terms
 * P(X = k) P(Y = s − k) whose sum is P(S = s), with the means and variances
 * of X, Y and S, which add. Built for the lesson on transforming random
 * variables.
 */
export function ConvolutionBars() {
  const [xName, setX] = useState(SUM_LAW_NAMES[0]);
  const [yName, setY] = useState(SUM_LAW_NAMES[0]);
  const [lo, hi] = sumRange(xName, yName);
  const [total, setTotal] = useState(7);
  const at = convolution(xName, yName, total);
  const n = at.values.length;
  const slot = (WIDTH - 2 * PAD) / n;
  const high = Math.max(...at.pmf);
  const y = (q: number) => HEIGHT - PAD - (q / high) * (HEIGHT - 2 * PAD - 10);
  const x = (i: number) => PAD + i * slot;
  const sum = at.terms.map((t) => `${t.px} × ${t.py}`).join(" + ");

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Law of X" options={SUM_LAW_NAMES} value={xName} onChange={setX} />
      <Choice label="Law of Y" options={SUM_LAW_NAMES} value={yName} onChange={setY} />
      <Slider label="Total s" value={at.s} min={lo} max={hi} onChange={setTotal} display={String(at.s)} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The law of S = X + Y, from ${lo} to ${hi}, as bars; the bar for s = ${at.s}, of height ${at.chance}, is filled.`}
          className="w-full max-w-[340px]"
        >
          {at.pmf.map((q, i) => (
            <rect
              key={at.values[i]}
              x={x(i) + slot * 0.15}
              y={y(q)}
              width={slot * 0.7}
              height={HEIGHT - PAD - y(q)}
              className={at.values[i] === at.s ? "fill-link stroke-link" : "fill-none stroke-ink-secondary"}
              fillOpacity={at.values[i] === at.s ? 0.5 : undefined}
              strokeWidth={1.5}
            />
          ))}
          <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          {at.values.map((v, i) =>
            n <= 12 || i % 2 === 0 ? (
              <text
                key={v}
                x={x(i) + slot / 2}
                y={HEIGHT - 8}
                textAnchor="middle"
                className="fill-ink-faint font-mono text-mono-label"
              >
                {v}
              </text>
            ) : null,
          )}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label={`P(S = ${at.s})`}>{`${sum} = ${at.chance}`}</Reading>
          <Reading label="E[X], E[Y], E[S]">{`${show(at.means[0])}, ${show(at.means[1])}, ${show(at.means[2])}`}</Reading>
          <Reading label="Var X, Var Y, Var S">
            {`${show(at.variances[0])}, ${show(at.variances[1])}, ${show(at.variances[2])}`}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`S = ${at.s} happens in ${at.terms.length === 1 ? "one way" : `${at.terms.length} ways`}: X = k and Y = ${at.s} − k, for k = ${at.terms.map((t) => t.k).join(", ")}. As X and Y are independent, each way has chance P(X = k) P(Y = ${at.s} − k), and the ways cannot happen together, so P(S = ${at.s}) is their sum, ${at.chance}. The filled bar is that chance; the outlined bars are the other totals. The means add, and so do the variances, because X and Y are independent.`}
      </p>
    </div>
  );
}
