"use client";

import { useState } from "react";
import { FACE_COUNTS, FACE_ESTIMATORS, facesEstimate, show, type FaceEstimator } from "@/lib/viz/statistics";
import { Choice, Readout, Reading, Slider } from "./controls";

const WIDTH = 340;
const HEIGHT = 180;
const PAD = 24;

/**
 * The exact sampling distribution of an estimate of a die's number of
 * faces N from n throws, as bars, with N marked. Choose the estimator and
 * N, and slide n: the largest throw is never too big but often too small,
 * twice the mean less 1 is right on average but spread wide, and the
 * stretched largest sits close to N with a small spread. The readout gives
 * each one's bias, standard error and mean squared error. Built for the
 * lesson on estimators.
 */
export function FacesEstimate() {
  const [n, setN] = useState(4);
  const [estimator, setEstimator] = useState<FaceEstimator>(FACE_ESTIMATORS[0]);
  const [faces, setFaces] = useState<number>(FACE_COUNTS[0]);
  const at = facesEstimate(estimator, faces, n);
  const hi = 2 * faces;
  const x = (v: number) => PAD + (v / hi) * (WIDTH - 2 * PAD);
  const top = Math.max(...at.values.map((v) => v.p));
  const base = HEIGHT - PAD;
  const y = (p: number) => base - (p / top) * (HEIGHT - 2 * PAD - 16);
  const width = Math.max(1, Math.min(10, ((WIDTH - 2 * PAD) / hi) * (estimator === "2 × mean − 1" ? 2 / n : 1) * 0.7));

  return (
    <div className="flex flex-col gap-4">
      <Slider label="Throws n" value={n} min={1} max={12} onChange={setN} />
      <Choice label="Estimator" options={FACE_ESTIMATORS} value={estimator} onChange={setEstimator} />
      <Choice label="Faces N" options={FACE_COUNTS} value={faces as (typeof FACE_COUNTS)[number]} onChange={setFaces} />
      <div className="flex flex-wrap items-start gap-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`The sampling distribution of ${estimator} from ${n} throws of a die with ${faces} faces, as bars on a line from 0 to ${hi}. The true N, ${faces}, is a solid line; the estimate's mean, ${show(at.mean)}, is a dashed line.`}
          className="w-full max-w-[340px]"
        >
          <line x1={PAD} y1={base} x2={WIDTH - PAD} y2={base} className="stroke-ink-faint" />
          {at.values.map(({ x: v, p }, i) =>
            p > 0 ? (
              <rect
                key={i}
                x={x(v) - width / 2}
                y={y(p)}
                width={width}
                height={base - y(p)}
                className="fill-ink-secondary"
                fillOpacity={0.7}
              />
            ) : null,
          )}
          <line x1={x(faces)} y1={PAD - 6} x2={x(faces)} y2={base} className="stroke-link" strokeWidth={2} />
          <text x={x(faces)} y={PAD - 10} textAnchor="middle" className="fill-ink-faint font-mono text-mono-label">
            N
          </text>
          <line
            x1={x(at.mean)}
            y1={PAD + 6}
            x2={x(at.mean)}
            y2={base}
            className="stroke-ink"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          {[0, faces, hi].map((t) => (
            <text
              key={t}
              x={x(t)}
              y={HEIGHT - 6}
              textAnchor="middle"
              className="fill-ink-faint font-mono text-mono-label"
            >
              {t}
            </text>
          ))}
        </svg>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="Mean of the estimate">{show(at.mean)}</Reading>
          <Reading label="Bias">{show(at.bias)}</Reading>
          <Reading label="Standard error">{show(at.se)}</Reading>
          <Reading label="Mean squared error">{show(at.mse)}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`From ${n} throws of a die with ${faces} faces, the estimate ${estimator} averages ${show(at.mean)}, a bias of ${show(at.bias)}. Its standard error is ${show(at.se)}, so its mean squared error is ${show(at.se)}² + ${show(at.bias)}² = ${show(at.mse)}. The solid line is the true N; the dashed line is where the estimate lands on average.`}
      </p>
    </div>
  );
}
