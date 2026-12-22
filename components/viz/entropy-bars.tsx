"use client";

import { useState } from "react";
import { FOUR_NAMES, FOUR_PRESETS, fourOutcomes, show, type FourPreset } from "@/lib/viz/information";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 190;
const PAD = 26;
/** The top of the scale, in bits: no chance the sliders make is rarer than 1 in 25. */
const TOP = 5;
const LETTERS = ["A", "B", "C", "D"];

/**
 * Entropy as an area. Four outcomes stand side by side, each a block as
 * wide as its chance and as tall as its surprise, so a block's area is its
 * share of the average and all of them together make the entropy: the
 * height of the solid line. Four sliders set the weights. Built for the
 * lesson on entropy.
 */
export function EntropyBars() {
  const [weights, setWeights] = useState<number[]>([...FOUR_PRESETS.Halving]);
  const at = fourOutcomes(weights);
  const preset = FOUR_NAMES.find((name) => FOUR_PRESETS[name].every((w, i) => w === weights[i])) ?? "Your own";
  const x = (p: number) => PAD + p * (WIDTH - 2 * PAD);
  const y = (bits: number) => HEIGHT - PAD - (bits / TOP) * (HEIGHT - 2 * PAD);
  const blocks = at.rows.map((row, i) => ({
    ...row,
    letter: LETTERS[i],
    from: at.rows.slice(0, i).reduce((sum, r) => sum + r.p, 0),
  }));
  const set = (i: number, weight: number) => setWeights(weights.map((w, j) => (j === i ? weight : w)));
  const verdict =
    at.total === 0
      ? "Give at least one outcome some weight."
      : at.entropy === 0
        ? "One outcome is certain, so there is nothing to learn: the entropy is 0."
        : at.entropy > at.most - 1e-9
          ? "All four are equally likely. This is the most entropy that four outcomes can have, log₂ 4 = 2 bits."
          : `On average an outcome brings ${show(at.entropy)} bits. A rare outcome makes a tall block, but a narrow one.`;

  return (
    <div className="flex flex-col gap-4">
      <Choice<FourPreset | "Your own">
        label="Weights"
        options={preset === "Your own" ? [...FOUR_NAMES, preset] : FOUR_NAMES}
        value={preset}
        onChange={(name) => name !== "Your own" && setWeights([...FOUR_PRESETS[name]])}
      />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {weights.map((w, i) => (
          <Slider
            key={LETTERS[i]}
            label={LETTERS[i]}
            value={w}
            min={0}
            max={8}
            onChange={(next) => set(i, next)}
            display={`p = ${at.rows[i].text}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Four blocks, each as wide as its outcome's chance and as tall as its surprise. ${blocks
            .filter((b) => b.surprise !== null)
            .map((b) => `${b.letter}: chance ${b.text}, surprise ${show(b.surprise!)} bits`)
            .join(
              "; ",
            )}. A solid line marks the entropy, ${show(at.entropy)} bits, and a dashed one the most it can be, 2.`}
          className="w-full max-w-[360px]"
        >
          {blocks
            .filter((b) => b.p > 0)
            .map((b) => (
              <g key={b.letter}>
                <rect
                  x={x(b.from)}
                  y={y(b.surprise!)}
                  width={x(b.p) - x(0)}
                  height={y(0) - y(b.surprise!)}
                  className="fill-link stroke-canvas"
                  fillOpacity={0.45}
                />
                <text
                  x={x(b.from + b.p / 2)}
                  y={HEIGHT - 9}
                  textAnchor="middle"
                  className="fill-ink-faint font-mono text-mono-label"
                >
                  {b.letter}
                </text>
              </g>
            ))}
          <line x1={PAD} y1={y(0)} x2={WIDTH - PAD} y2={y(0)} className="stroke-ink-faint" />
          <line
            x1={PAD}
            y1={y(at.most)}
            x2={WIDTH - PAD}
            y2={y(at.most)}
            className="stroke-ink-secondary"
            strokeDasharray="4 3"
          />
          <line
            x1={PAD}
            y1={y(at.entropy)}
            x2={WIDTH - PAD}
            y2={y(at.entropy)}
            className="stroke-ink"
            strokeWidth={2}
          />
          {[0, 1, 2, 3, 4, 5].map((bits) => (
            <text
              key={bits}
              x={PAD - 8}
              y={y(bits) + 4}
              textAnchor="end"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {bits}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          {blocks.map((b) => (
            <Reading key={b.letter} label={b.letter}>
              {b.surprise === null ? "never happens" : `${b.text} × ${show(b.surprise)} = ${show(b.share)}`}
            </Reading>
          ))}
          <Reading label="Entropy">{`${show(at.entropy)} bits`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {verdict} The solid line is the entropy, and the dashed one the most it can be.
      </p>
    </div>
  );
}
