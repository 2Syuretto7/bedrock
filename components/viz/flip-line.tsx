"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const MIN = -14;
const MAX = 14;
const WIDTH = 600;
const PAD = 20;
const at = (n: number) => PAD + ((n - MIN) / (MAX - MIN)) * (WIDTH - 2 * PAD);

const MOVES = {
  "add 3": (n: number) => n + 3,
  "take 4": (n: number) => n - 4,
  "× 2": (n: number) => n * 2,
  "× −1": (n: number) => -n,
  "× −2": (n: number) => -2 * n,
  "÷ −2": (n: number) => -n / 2,
} as const;
type Move = keyof typeof MOVES;
const NAMES = Object.keys(MOVES) as Move[];

const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));
const relation = (p: number, q: number) => (p < q ? "<" : p > q ? ">" : "=");

function Line({ a, b, label }: { a: number; b: number; label: string }) {
  const ticks = Array.from({ length: MAX - MIN + 1 }, (_, k) => MIN + k);
  return (
    <svg viewBox={`0 0 ${WIDTH} 64`} role="img" aria-label={label} className="w-full text-ink-faint">
      <line x1={PAD} x2={WIDTH - PAD} y1={36} y2={36} stroke="currentColor" />
      {ticks.map((n) => (
        <g key={n}>
          <line x1={at(n)} x2={at(n)} y1={n % 5 === 0 ? 30 : 33} y2={n % 5 === 0 ? 42 : 39} stroke="currentColor" />
          {n % 5 === 0 ? (
            <text x={at(n)} y={58} textAnchor="middle" className="fill-current font-mono text-mono-label">
              {minus(n)}
            </text>
          ) : null}
        </g>
      ))}
      <circle cx={at(a)} cy={36} r={5} className="fill-current text-link" />
      <text x={at(a)} y={20} textAnchor="middle" className="fill-ink font-mono text-mono-label">
        a
      </text>
      <circle cx={at(b)} cy={36} r={5} className="fill-canvas stroke-current text-ink" strokeWidth={1.5} />
      <text x={at(b)} y={a === b ? 10 : 20} textAnchor="middle" className="fill-ink font-mono text-mono-label">
        b
      </text>
    </svg>
  );
}

/**
 * Doing the same thing to both sides of an inequality: two numbers on a
 * line, then the same move made to each. Adding, taking away or
 * multiplying by a positive number keeps their order; multiplying or
 * dividing by a negative one reflects the line through 0, and the order
 * turns round. Built for the lesson on formulas and inequalities.
 */
export function FlipLine() {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(5);
  const [move, setMove] = useState<Move>("× −2");
  const f = MOVES[move];
  const [fa, fb] = [f(a), f(b)];
  const before = relation(a, b);
  const after = relation(fa, fb);
  const turned = before !== after;
  const words =
    a === b
      ? "The two numbers are equal, and equal numbers stay equal whatever you do to both."
      : turned
        ? "The order turned round: multiplying or dividing by a negative number reflects every number through 0, so the one that was on the left is now on the right."
        : "The order stayed the same: adding or taking away slides both numbers along together, and multiplying by a positive number stretches the line without turning it.";

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="a" value={a} min={-6} max={6} onChange={setA} display={minus(a)} />
        <Slider code label="b" value={b} min={-6} max={6} onChange={setB} display={minus(b)} />
      </div>
      <Choice label="Do to both" options={NAMES} value={move} onChange={setMove} />
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-label text-ink-faint uppercase">Before</span>
        <Line a={a} b={b} label={`Before: a is ${minus(a)} and b is ${minus(b)}`} />
        <span className="font-mono text-mono-label text-ink-faint uppercase">After {move}</span>
        <Line a={fa} b={fb} label={`After ${move}: a becomes ${minus(fa)} and b becomes ${minus(fb)}`} />
      </div>
      <Readout className="flex flex-col gap-1">
        <Reading label="Before">{`${minus(a)} ${before} ${minus(b)}`}</Reading>
        <Reading label="After">{`${minus(fa)} ${after} ${minus(fb)}`}</Reading>
        <span className="font-sans text-ink-secondary">{words}</span>
      </Readout>
    </div>
  );
}
