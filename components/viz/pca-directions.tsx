"use client";

import { useState } from "react";
import { qText, signed } from "@/lib/viz/linear";
import {
  CLOUD_NAMES,
  CLOUDS,
  type CloudName,
  covariance,
  fixed2,
  qNum,
  quadraticForm,
  varianceAlong,
} from "@/lib/viz/spaces";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading, Slider } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

/**
 * Principal components of points in the plane: turn a direction and see
 * each point's projection onto it, with the variance of those projections,
 * uᵀCu. It is greatest along the first principal component, the
 * eigenvector of the covariance matrix C with the larger eigenvalue,
 * drawn as an arrow. Built for the lesson on principal component analysis.
 */
export function PcaDirections() {
  const [name, setName] = useState<CloudName>("Along a slope");
  const [angle, setAngle] = useState(90);
  const points = CLOUDS[name];
  const { c, mean } = covariance(points);
  const f = quadraticForm(qNum(c[0][0]), qNum(c[0][1]), qNum(c[1][1]));
  const t = (angle * Math.PI) / 180;
  const u: [number, number] = [Math.cos(t), Math.sin(t)];
  const variance = varianceAlong(c, angle);
  const pcAngle = (((Math.atan2(f.v1[1], f.v1[0]) * 180) / Math.PI + 180) % 180).toFixed(1);
  const [mx, my] = mean.map(qNum);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Points" options={CLOUD_NAMES} value={name} onChange={setName} />
      <Slider label="Direction" value={angle} min={0} max={175} step={5} onChange={setAngle} display={`${angle}°`} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -4, xMax: 4, yMin: -4, yMax: 4 }}
          every={1}
          label={`${points.length} points centred on (${qText(mean[0])}, ${qText(mean[1])}), the line through the centre at ${angle} degrees with each point's projection onto it, and the first principal component at ${pcAngle} degrees.`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(mx - 6 * u[0])}
                y1={p.y(my - 6 * u[1])}
                x2={p.x(mx + 6 * u[0])}
                y2={p.y(my + 6 * u[1])}
                className="stroke-link"
                strokeOpacity={0.7}
              />
              {points.map(([x, y], k) => {
                const s = (x - mx) * u[0] + (y - my) * u[1];
                const foot: [number, number] = [mx + s * u[0], my + s * u[1]];
                return (
                  <g key={k}>
                    <line
                      x1={p.x(x)}
                      y1={p.y(y)}
                      x2={p.x(foot[0])}
                      y2={p.y(foot[1])}
                      className="stroke-ink-faint"
                      strokeDasharray="2 2"
                    />
                    <circle cx={p.x(foot[0])} cy={p.y(foot[1])} r={2.5} className="fill-link" />
                    <circle cx={p.x(x)} cy={p.y(y)} r={4} className="fill-ink" />
                  </g>
                );
              })}
              <Arrow
                p={p}
                from={[mx, my]}
                to={[mx + 2.5 * f.v1[0], my + 2.5 * f.v1[1]]}
                name="PC 1"
                className="stroke-ink-secondary fill-ink-secondary"
                dashed
              />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">C</span>
            <MatrixGrid label="The covariance matrix" rows={c.map((r) => r.map(qText))} />
          </div>
          <Reading code label="variance along u">
            {fixed2(variance)}
          </Reading>
          <Reading code label="λ₁, λ₂">
            {`${fixed2(f.l1)}, ${fixed2(f.l2)}`}
          </Reading>
          <Reading label="First component">{`${pcAngle}°`}</Reading>
          <Reading label="Explained by it">{`${((100 * f.l1) / (f.l1 + f.l2)).toFixed(1)} per cent`}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {`The variance of the projections onto u is uᵀCu = ${fixed2(variance)}. It is never more than λ₁ = ${fixed2(f.l1)}, reached along the first principal component, and never less than λ₂ = ${fixed2(f.l2)}, at right angles to it. `}
        {f.l1 - f.l2 < 0.5
          ? "The two eigenvalues are close, so no direction stands out: one component would keep little more than half the variance."
          : `Keeping only the first component keeps ${((100 * f.l1) / (f.l1 + f.l2)).toFixed(1)} per cent of the total variance, ${signed(Number((f.l1 + f.l2).toFixed(2)))}, which is the trace of C.`}
      </p>
    </div>
  );
}
