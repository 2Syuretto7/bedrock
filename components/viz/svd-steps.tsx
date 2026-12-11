"use client";

import { useState } from "react";
import { signed } from "@/lib/viz/linear";
import { degreesOf, fixed2, SVD_MATRICES, SVD_NAMES, type SvdName, svd2 } from "@/lib/viz/spaces";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading, Steps } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

type V = [number, number];
const pair = (v: readonly number[]) => `(${fixed2(v[0])}, ${fixed2(v[1])})`;

const WORDS = [
  "The unit circle, with the right singular vectors v₁ and v₂: perpendicular unit vectors that A sends to perpendicular vectors.",
  "Vᵀ turns the plane so that v₁ and v₂ lie along the axes. A rotation, or a reflection, keeps the circle a circle.",
  "Σ stretches along the axes, by σ₁ and σ₂, the singular values: the circle becomes an ellipse.",
  "U turns the ellipse into place: its axes now point along u₁ and u₂, with half-lengths σ₁ and σ₂. This is the circle times A.",
];

/**
 * The SVD of a 2 by 2 matrix as three steps: turn by Vᵀ, stretch by Σ,
 * turn by U. The unit circle goes to the ellipse that A makes of it, whose
 * longest half-axis is σ₁, the most A stretches any vector: the matrix
 * norm. Built for the lesson on the singular value decomposition.
 */
export function SvdSteps() {
  const [name, setName] = useState<SvdName>("Shear");
  const [step, setStep] = useState(0);
  const m = SVD_MATRICES[name];
  const { sigma1, sigma2, v1, v2, u1, u2 } = svd2(m);
  // Each stage as the map from the circle: I, Vᵀ, ΣVᵀ, UΣVᵀ = A.
  const stage = (x: V): V => {
    if (step === 0) return x;
    const t: V = [v1[0] * x[0] + v1[1] * x[1], v2[0] * x[0] + v2[1] * x[1]];
    if (step === 1) return t;
    const s: V = [sigma1 * t[0], sigma2 * t[1]];
    if (step === 2) return s;
    return [u1[0] * s[0] + u2[0] * s[1], u1[1] * s[0] + u2[1] * s[1]];
  };
  const circle = Array.from({ length: 73 }, (_, k) =>
    stage([Math.cos((k * Math.PI) / 36), Math.sin((k * Math.PI) / 36)]),
  );
  const ends: [V, V] = [stage(v1), stage(v2)];

  const choose = (next: SvdName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Matrix" options={SVD_NAMES} value={name} onChange={choose} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -4, xMax: 4, yMin: -4, yMax: 4 }}
          every={1}
          label={`Step ${step + 1} of 4: the unit circle ${step === 0 ? "as it starts" : step === 3 ? "sent by A to an ellipse" : "part way"}, with v₁ and v₂ now at ${pair(ends[0])} and ${pair(ends[1])}.`}
        >
          {(p) => (
            <>
              <path
                d={circle.map(([x, y], k) => `${k ? "L" : "M"}${p.x(x).toFixed(1)},${p.y(y).toFixed(1)}`).join(" ")}
                className="fill-active-fill stroke-link"
                fillOpacity={0.4}
              />
              <Arrow
                p={p}
                from={[0, 0]}
                to={ends[0]}
                name={step === 3 ? "σ₁u₁" : "v₁"}
                className="stroke-ink fill-ink"
              />
              <Arrow
                p={p}
                from={[0, 0]}
                to={ends[1]}
                name={step === 3 ? "σ₂u₂" : "v₂"}
                className="stroke-ink-secondary fill-ink-secondary"
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">A</span>
            <MatrixGrid label="The matrix A" rows={m.map((r) => r.map(signed))} />
          </div>
          <Reading code label="σ₁, σ₂">
            {`${fixed2(sigma1)}, ${fixed2(sigma2)}`}
          </Reading>
          <Reading code label="v₁, v₂">
            {`${pair(v1)}, ${pair(v2)}`}
          </Reading>
          <Reading code label="u₁, u₂">
            {`${pair(u1)}, ${pair(u2)}`}
          </Reading>
          <Reading code label="‖A‖ = σ₁">
            {fixed2(sigma1)}
          </Reading>
        </Readout>
      </div>
      <Steps step={step} count={WORDS.length} onStep={setStep} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WORDS[step]}
        {step === 3
          ? sigma2 < 1e-9
            ? " σ₂ is 0, so the ellipse is flattened to a segment: A has rank 1."
            : ` The longest half-axis, σ₁ = ${fixed2(sigma1)}, is the most A stretches any unit vector, at v₁, ${degreesOf(v1)}° round from the x-axis; σ₁σ₂ = ${fixed2(sigma1 * sigma2)} is the area factor, |det A|.`
          : ""}
      </p>
    </div>
  );
}
