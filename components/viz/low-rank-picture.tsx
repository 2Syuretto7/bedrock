"use client";

import { useState } from "react";
import { signed } from "@/lib/viz/linear";
import { LAYERS, lowRank } from "@/lib/viz/spaces";
import { Readout, Reading, Slider } from "./controls";

/**
 * A picture of 64 numbers kept to its k largest singular values: each
 * square shows its number, shaded from light to dark, and the readout
 * gives what is lost, ‖A − Aₖ‖², which is the sum of the squares of the
 * singular values left out. Built for the lesson on low-rank
 * approximation.
 */
export function LowRankPicture() {
  const [k, setK] = useState(1);
  const { picture, dropped, kept, total } = lowRank(k);
  const full = lowRank(LAYERS.length).picture;
  const low = Math.min(...full.flat());
  const high = Math.max(...full.flat());

  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Singular values kept"
        value={k}
        min={0}
        max={LAYERS.length}
        onChange={setK}
        display={`${k} of ${LAYERS.length}`}
      />
      <div
        role="table"
        aria-label={`The picture kept to rank ${k}, as 8 rows of 8 numbers`}
        className="grid w-full max-w-sm grid-cols-8 border border-hairline font-mono text-mono-label"
      >
        {picture.map((row, i) => (
          <div key={i} role="row" className="contents">
            {row.map((v, j) => (
              <span
                key={j}
                role="cell"
                className="relative flex aspect-square items-center justify-center border border-hairline text-ink"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 bg-active-fill"
                  style={{ opacity: (0.8 * (v - low)) / (high - low) }}
                />
                <span className="relative">{signed(v)}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <Readout className="flex flex-col gap-2">
        <Reading code label="σ₁, σ₂, σ₃, σ₄">
          {LAYERS.map((l) => l.sigma).join(", ")}
        </Reading>
        <Reading code label="‖A − Aₖ‖²">
          {`${dropped}${
            k < LAYERS.length
              ? ` = ${LAYERS.slice(k)
                  .map((l) => `${l.sigma}²`)
                  .join(" + ")}`
              : ""
          }`}
        </Reading>
        <Reading label="Share of ‖A‖² kept">{`${kept} of ${total}, ${((100 * kept) / total).toFixed(1)} per cent`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {k === 0
          ? "With nothing kept, every square is 0 and the whole of ‖A‖² is lost."
          : k === LAYERS.length
            ? "All four singular values are kept, so this is the picture itself: it has rank 4, and nothing is lost."
            : `Rank ${k} keeps the ${k === 1 ? "largest layer" : `${k} largest layers`}, σᵢuᵢvᵢᵀ. By the Eckart–Young theorem no matrix of rank ${k} is closer to the picture: the squared error, ${dropped}, is the sum of the squares of the singular values left out, and it is ${((100 * dropped) / total).toFixed(1)} per cent of the whole.`}
      </p>
    </div>
  );
}
