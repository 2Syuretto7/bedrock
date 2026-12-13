"use client";

import { useState } from "react";
import { CLT_LAW_NAMES, cltRange, cltSum, show } from "@/lib/viz/probability";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 180;
const PAD = 24;

/**
 * The exact law of the sum of n independent draws from a law, as bars,
 * with the normal density of the same mean and variance drawn over them.
 * Sliders set n and a cut c; the readout compares P(S ≤ c) exactly with the
 * normal approximation, with and without the continuity correction, and
 * gives the largest gap between the two CDFs. Built for the lesson on the
 * central limit theorem.
 */
export function CltSums() {
  const [name, setName] = useState(CLT_LAW_NAMES[0]);
  const [n, setN] = useState(1);
  const [cut, setCut] = useState(3);
  const [lo, hi] = cltRange(name, n);
  const at = cltSum(name, n, cut);
  const count = at.values.length;
  const slot = (WIDTH - 2 * PAD) / count;
  const high = Math.max(...at.pmf, ...at.density);
  const y = (q: number) => HEIGHT - PAD - (q / high) * (HEIGHT - 2 * PAD - 8);
  const x = (i: number) => PAD + i * slot;
  const curve = at.values
    .flatMap((v, i) => {
      // Several points across each bar, so the curve is smooth when there are few values.
      const steps = Math.max(1, Math.ceil(24 / count));
      return Array.from({ length: steps }, (_, k) => {
        const t = v - 0.5 + (k + 0.5) / steps;
        const d = Math.exp(-(((t - at.mean) / at.sd) ** 2) / 2) / (at.sd * Math.sqrt(2 * Math.PI));
        return [x(i) + ((k + 0.5) / steps) * slot, y(d)] as const;
      });
    })
    .map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`)
    .join(" ");

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Law of each draw" options={CLT_LAW_NAMES} value={name} onChange={setName} />
      <Slider label="Draws n" value={n} min={1} max={40} onChange={setN} display={String(n)} />
      <Slider label="Cut c" value={at.c} min={lo} max={hi} onChange={setCut} display={String(at.c)} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The law of the sum of ${n} draws, from ${lo} to ${hi}, as bars, with the normal density of mean ${show(at.mean)} and standard deviation ${show(at.sd)} drawn as a curve over them. The bars up to c = ${at.c} are filled.`}
          className="w-full max-w-[340px]"
        >
          {at.pmf.map((q, i) => (
            <rect
              key={at.values[i]}
              x={x(i) + (count > 60 ? 0 : slot * 0.1)}
              y={y(q)}
              width={count > 60 ? slot : slot * 0.8}
              height={HEIGHT - PAD - y(q)}
              className={at.values[i] <= at.c ? "fill-link stroke-none" : "fill-none stroke-ink-secondary"}
              fillOpacity={at.values[i] <= at.c ? 0.35 : undefined}
              strokeWidth={count > 60 ? 0.5 : 1.25}
            />
          ))}
          <path d={curve} className="fill-none stroke-ink" strokeWidth={1.5} />
          <line x1={PAD} y1={HEIGHT - PAD} x2={WIDTH - PAD} y2={HEIGHT - PAD} className="stroke-ink-faint" />
          <text x={PAD} y={HEIGHT - 6} className="fill-ink-faint font-mono text-mono-label">
            {lo}
          </text>
          <text x={WIDTH - PAD} y={HEIGHT - 6} textAnchor="end" className="fill-ink-faint font-mono text-mono-label">
            {hi}
          </text>
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Mean, standard deviation">{`${show(at.mean)}, ${show(at.sd)}`}</Reading>
          <Reading label={`P(S ≤ ${at.c}) exactly`}>{show(at.exact, 4)}</Reading>
          <Reading label="Normal, corrected">{show(at.corrected, 4)}</Reading>
          <Reading label="Normal, uncorrected">{show(at.plain, 4)}</Reading>
          <Reading label="Largest gap">{show(at.gap, 4)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The sum of ${n} draws has mean ${show(at.mean)} and standard deviation ${show(at.sd)}. The bars are its exact law, filled up to ${at.c}, and the curve is the normal with the same mean and standard deviation. Exactly, P(S ≤ ${at.c}) = ${show(at.exact, 4)}; the normal gives ${show(at.corrected, 4)} with the continuity correction, at ${at.c} + 0.5, and ${show(at.plain, 4)} without it. Over every cut the corrected normal is at most ${show(at.gap, 4)} out, and the gap shrinks as n grows, more slowly for a skewed law.`}
      </p>
    </div>
  );
}
