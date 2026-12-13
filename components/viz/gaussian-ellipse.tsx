"use client";

import { useState } from "react";
import { gaussianView, show } from "@/lib/viz/probability";
import { Readout, Reading, Slider } from "./controls";

const SIZE = 300;
const PAD = 16;
const REACH = 5;

/**
 * A bivariate normal with means 0, drawn as its one- and two-standard-
 * deviation ellipses, with sliders for the two standard deviations and the
 * correlation. A level line marks Y = y; on it, the conditional law of X
 * given Y = y is drawn as its mean, on the dashed regression line, and a
 * bar one conditional standard deviation either side. Built for the lesson
 * on the multivariate normal.
 */
export function GaussianEllipse() {
  const [sxQ, setSx] = useState(6);
  const [syQ, setSy] = useState(4);
  const [rhoT, setRho] = useState(12);
  const [yT, setY] = useState(10);
  const [sx, sy, rho, y] = [sxQ / 4, syQ / 4, rhoT / 20, yT / 10];
  const at = gaussianView(sx, sy, rho, y);
  const scale = (SIZE / 2 - PAD) / REACH;
  const px = (x: number) => SIZE / 2 + x * scale;
  const py = (v: number) => SIZE / 2 - v * scale;
  const outline = (k: number) =>
    at
      .ellipse(k)
      .map(([x, v], i) => `${i === 0 ? "M" : "L"}${px(x).toFixed(1)},${py(v).toFixed(1)}`)
      .join(" ") + " Z";
  const [lo, hi] = [at.conditionalMean - at.conditionalSd, at.conditionalMean + at.conditionalSd];

  return (
    <div className="flex flex-col gap-4">
      <Slider code label="σ of X" value={sxQ} min={2} max={8} onChange={setSx} display={show(sx, 2)} />
      <Slider code label="σ of Y" value={syQ} min={2} max={8} onChange={setSy} display={show(sy, 2)} />
      <Slider code label="Correlation ρ" value={rhoT} min={-19} max={19} onChange={setRho} display={show(rho, 2)} />
      <Slider code label="Given Y = y" value={yT} min={-25} max={25} onChange={setY} display={show(y, 1)} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`The one and two standard deviation ellipses of a bivariate normal with σ of X ${show(sx, 2)}, σ of Y ${show(sy, 2)} and correlation ${show(rho, 2)}, X across and Y up. A level line marks Y = ${show(y, 1)}; on it the conditional mean of X, ${show(at.conditionalMean)}, sits on the dashed regression line, with a bar ${show(at.conditionalSd)} either side.`}
          className="w-full max-w-[300px]"
        >
          <line x1={PAD} y1={SIZE / 2} x2={SIZE - PAD} y2={SIZE / 2} className="stroke-ink-faint" />
          <line x1={SIZE / 2} y1={PAD} x2={SIZE / 2} y2={SIZE - PAD} className="stroke-ink-faint" />
          <path d={outline(2)} className="fill-none stroke-ink-secondary" strokeWidth={1} />
          <path d={outline(1)} className="fill-link stroke-ink" fillOpacity={0.12} strokeWidth={1.5} />
          <line
            x1={px(at.slope * -REACH)}
            y1={py(-REACH)}
            x2={px(at.slope * REACH)}
            y2={py(REACH)}
            className="stroke-link"
            strokeDasharray="4 3"
          />
          <line x1={PAD} y1={py(y)} x2={SIZE - PAD} y2={py(y)} className="stroke-ink-faint" strokeDasharray="2 3" />
          <rect x={px(lo)} y={py(y) - 3} width={px(hi) - px(lo)} height={6} className="fill-link" fillOpacity={0.5} />
          <rect x={px(at.conditionalMean) - 4} y={py(y) - 4} width={8} height={8} className="fill-ink" />
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading
            code
            label="Σ"
          >{`[[${show(at.sigma[0][0])}, ${show(at.sigma[0][1])}], [${show(at.sigma[1][0])}, ${show(at.sigma[1][1])}]]`}</Reading>
          <Reading label="Eigenvalues">{`${show(at.eigen[0])}, ${show(at.eigen[1])}`}</Reading>
          <Reading code label="Slope ρσX/σY">
            {show(at.slope)}
          </Reading>
          <Reading label={`E[X | Y = ${show(y, 1)}]`}>{show(at.conditionalMean)}</Reading>
          <Reading label="SD of X given Y">{show(at.conditionalSd)}</Reading>
          <Reading code label="Inside 1σ, 2σ ellipses">{`${show(at.inside[0])}, ${show(at.inside[1])}`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The ellipses are the points one and two standard deviations from the mean in the sense of Σ; they hold ${show(at.inside[0])} and ${show(at.inside[1])} of the chance. Their axes point along the eigenvectors of Σ, with half-lengths √λ = ${show(Math.sqrt(at.eigen[0]))} and ${show(Math.sqrt(at.eigen[1]))} for the inner one. Given Y = ${show(y, 1)}, X is normal with mean ${show(at.slope)} × ${show(y, 1)} = ${show(at.conditionalMean)}, on the dashed regression line, and standard deviation σ√(1 − ρ²) = ${show(at.conditionalSd)}, the same whatever y is.`}
      </p>
    </div>
  );
}
