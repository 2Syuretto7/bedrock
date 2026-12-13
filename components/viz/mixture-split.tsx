"use client";

import { useState } from "react";
import { DICE_PAIRS, mixtureSplit, show, type DicePair } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 170;
const PAD = 24;

/**
 * A bag holding two dice: die A is picked with chance p, die B otherwise,
 * and X is the number thrown. The bars are the law of X; below them, its
 * variance is split into the average variance within a die and the
 * variance of the die's mean between the two, which add up to Var X. Built
 * for the lesson on conditional expectation.
 */
export function MixtureSplit() {
  const [pair, setPair] = useState<DicePair>(DICE_PAIRS[0]);
  const [twentieths, setTwentieths] = useState(10);
  const p = twentieths / 20;
  const at = mixtureSplit(pair, p);
  const n = at.pmf.length;
  const slot = (WIDTH - 2 * PAD) / n;
  const high = Math.max(...at.pmf);
  const y = (q: number) => HEIGHT - PAD - (q / high) * (HEIGHT - 2 * PAD - 10);
  const x = (v: number) => PAD + (v - 0.5) * slot;
  const split = (WIDTH - 2 * PAD) * (at.total === 0 ? 0 : at.within / at.total);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Dice in the bag, A and B" options={DICE_PAIRS} value={pair} onChange={setPair} />
      <Slider
        label="Chance of picking die A, p"
        value={twentieths}
        min={0}
        max={20}
        onChange={setTwentieths}
        display={show(p, 2)}
      />
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex w-full max-w-[340px] flex-col gap-3">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`The law of X, the number thrown, from 1 to ${n}, as bars. E[X | A] = ${show(at.means[0])} and E[X | B] = ${show(at.means[1])} are marked by dashed lines, and E[X] = ${show(at.mean)} by a solid line.`}
            className="w-full"
          >
            {at.pmf.map((q, i) => (
              <rect
                key={i}
                x={x(i + 1) + slot * 0.15}
                y={y(q)}
                width={slot * 0.7}
                height={HEIGHT - PAD - y(q)}
                className="fill-none stroke-ink-secondary"
                strokeWidth={1.5}
              />
            ))}
            {at.means.map((m, i) => (
              <line
                key={i}
                x1={x(m) + slot / 2}
                y1={PAD - 4}
                x2={x(m) + slot / 2}
                y2={HEIGHT - PAD}
                className="stroke-link"
                strokeDasharray="4 3"
              />
            ))}
            <line
              x1={x(at.mean) + slot / 2}
              y1={PAD - 8}
              x2={x(at.mean) + slot / 2}
              y2={HEIGHT - PAD}
              className="stroke-ink"
              strokeWidth={2}
            />
            <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
            {at.pmf.map((_, i) =>
              n <= 12 || (i + 1) % 2 === 0 ? (
                <text
                  key={i}
                  x={x(i + 1) + slot / 2}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-ink-faint font-mono text-mono-label"
                >
                  {i + 1}
                </text>
              ) : null,
            )}
          </svg>
          <svg
            viewBox={`0 0 ${WIDTH} 44`}
            role="img"
            aria-label={`Var X = ${show(at.total)}, split into ${show(at.within)} within a die, the filled part, and ${show(at.between)} between the dice, the outlined part.`}
            className="w-full"
          >
            <rect x={PAD} y={4} width={split} height={18} className="fill-link" fillOpacity={0.5} />
            <rect
              x={PAD + split}
              y={4}
              width={WIDTH - 2 * PAD - split}
              height={18}
              className="fill-none stroke-ink-secondary"
            />
            <text x={PAD} y={38} className="fill-ink-faint font-mono text-mono-label">
              within
            </text>
            <text x={WIDTH - PAD} y={38} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
              between
            </text>
          </svg>
        </div>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="E[X | A], E[X | B]">{`${show(at.means[0])}, ${show(at.means[1])}`}</Reading>
          <Reading label="E[X] = E[E[X | Y]]">{`${show(p, 2)} × ${show(at.means[0])} + ${show(1 - p, 2)} × ${show(at.means[1])} = ${show(at.mean)}`}</Reading>
          <Reading label="E[Var(X | Y)], within">{show(at.within)}</Reading>
          <Reading label="Var(E[X | Y]), between">{show(at.between)}</Reading>
          <Reading label="Sum">{show(at.total)}</Reading>
          <Reading label="Var X from the bars">{show(at.direct)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`Die A has ${at.a} sides and die B ${at.b}. The dashed lines are the means of each die, ${show(at.means[0])} and ${show(at.means[1])}, and the solid line their average weighted by the chances of picking each, ${show(at.mean)}. The strip below splits Var X = ${show(at.total)} into the average spread within a die, ${show(at.within)}, filled, and the spread of the die's mean between the two dice, ${show(at.between)}, outlined. The between part is 0 when p is 0 or 1, as then there is only one die.`}
      </p>
    </div>
  );
}
