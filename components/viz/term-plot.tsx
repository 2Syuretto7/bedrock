"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider } from "./controls";

const RULES = ["an + b", "n² + b", "r·uₙ + d"] as const;
type Rule = (typeof RULES)[number];
const COUNT = 8;
const minus = (v: number) => (v < 0 ? `−${-v}` : String(v));
const W = 320;
const H = 200;
const PAD = 28;

/** The first eight terms of the chosen sequence. */
function terms(rule: Rule, a: number, b: number, r: number, d: number, first: number): number[] {
  if (rule === "an + b") return Array.from({ length: COUNT }, (_, i) => a * (i + 1) + b);
  if (rule === "n² + b") return Array.from({ length: COUNT }, (_, i) => (i + 1) ** 2 + b);
  const out = [first];
  while (out.length < COUNT) out.push(r * out.at(-1)! + d);
  return out;
}

const signed = (k: number) => (k < 0 ? `− ${-k}` : `+ ${k}`);

/**
 * A sequence's first eight terms as points (n, uₙ), made by a formula for
 * the nth term or by a rule from each term to the next. Pick a position to
 * see how its term is found: straight from n by the formula, or from the
 * term before by the rule, which needs every earlier term first. Built for
 * the lesson on sequences.
 */
export function TermPlot() {
  const [rule, setRule] = useState<Rule>("an + b");
  const [a, setA] = useState(3);
  const [b, setB] = useState(-1);
  const [r, setR] = useState(2);
  const [d, setD] = useState(-1);
  const [first, setFirst] = useState(2);
  const [n, setN] = useState(5);
  const us = terms(rule, a, b, r, d, first);
  const lo = Math.min(0, ...us);
  const hi = Math.max(1, ...us);
  const x = (k: number) => PAD + ((k - 1) / (COUNT - 1)) * (W - 2 * PAD);
  const y = (v: number) => H - PAD - ((v - lo) / (hi - lo)) * (H - 2 * PAD);
  const u = us[n - 1];
  const how =
    rule === "an + b"
      ? `u${sub(n)} = ${minus(a)} × ${n} ${signed(b)} = ${minus(u)}`
      : rule === "n² + b"
        ? `u${sub(n)} = ${n}² ${signed(b)} = ${minus(u)}`
        : n === 1
          ? `u₁ = ${minus(first)}, the first term`
          : `u${sub(n)} = ${minus(r)} × u${sub(n - 1)} ${signed(d)} = ${minus(r)} × ${us[n - 2] < 0 ? `(${minus(us[n - 2])})` : us[n - 2]} ${signed(d)} = ${minus(u)}`;

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Rule"
        options={RULES}
        value={rule}
        onChange={setRule}
        render={(option) => (option === "r·uₙ + d" ? "uₙ₊₁ = r·uₙ + d" : `uₙ = ${option}`)}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {rule === "r·uₙ + d" ? (
          <>
            <Slider code label="u₁" value={first} min={-3} max={5} onChange={setFirst} display={minus(first)} />
            <Slider code label="r" value={r} min={-2} max={3} onChange={setR} display={minus(r)} />
            <Slider code label="d" value={d} min={-3} max={3} onChange={setD} display={minus(d)} />
          </>
        ) : (
          <>
            {rule === "an + b" ? (
              <Slider code label="a" value={a} min={-3} max={5} onChange={setA} display={minus(a)} />
            ) : null}
            <Slider code label="b" value={b} min={-5} max={5} onChange={setB} display={minus(b)} />
          </>
        )}
        <Slider code label="Position n" value={n} min={1} max={COUNT} onChange={setN} />
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`The first ${COUNT} terms plotted against their positions: ${us.join(", ")}. Term ${n} is marked.`}
        className="w-full max-w-[420px]"
      >
        <line x1={PAD} x2={W - PAD} y1={y(0)} y2={y(0)} className="stroke-hairline" strokeWidth={1} />
        {us.map((v, i) => (
          <g key={i}>
            <text x={x(i + 1)} y={H - 8} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
              {i + 1}
            </text>
            {i + 1 === n ? (
              <rect x={x(i + 1) - 6} y={y(v) - 6} width={12} height={12} className="fill-active-fill stroke-ink" />
            ) : (
              <circle cx={x(i + 1)} cy={y(v)} r={3.5} className="fill-ink-secondary" />
            )}
          </g>
        ))}
      </svg>
      <Readout className="flex min-w-0 flex-col gap-2">
        <Reading label="Terms">{us.map(minus).join(", ")}, …</Reading>
        <Reading label={`Term ${n}`}>{how}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {rule === "r·uₙ + d"
          ? n === 1
            ? "Term 1 is the first term, given with the rule. The marked square is term 1."
            : `The rule works from the term before, so term ${n} needs all ${n - 1} terms before it first. The marked square is term ${n}.`
          : `The formula goes straight from the position to the term, with no need for the terms before it. The marked square is term ${n}.`}
      </p>
    </div>
  );
}

/** A whole number as subscript digits, for uₙ written with its position. */
function sub(k: number): string {
  return String(k)
    .split("")
    .map((digit) => "₀₁₂₃₄₅₆₇₈₉"[Number(digit)])
    .join("");
}
