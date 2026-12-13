"use client";

import { useState } from "react";
import {
  criticalAt,
  CRITICAL_FUNCTIONS,
  CRITICAL_NAMES,
  type CriticalName,
  levelCurve,
  quadraticAt,
  segmentsPath,
  show,
  showVec,
} from "@/lib/viz/multivariable";
import { Choice, Readout, Reading } from "./controls";
import { MatrixGrid } from "./matrix-grid";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };
/** How far the quadratic's level curves reach about the point, and the heights above and below f(a) they are drawn at. */
const NEAR = 0.9;
const RINGS = [-1.2, -0.6, -0.2, 0.2, 0.6, 1.2];

const VERDICT = {
  minimum: "Both eigenvalues are positive: the Hessian is positive definite, and f has a local minimum here.",
  maximum: "Both eigenvalues are negative: the Hessian is negative definite, and f has a local maximum here.",
  saddle:
    "The eigenvalues have opposite signs: the Hessian is indefinite, f rises along one eigenvector and falls along the other, and the point is a saddle.",
  inconclusive:
    "One eigenvalue is 0, so det H = 0 and the test says nothing: the second-order terms are flat along that eigenvector, and the third-order ones decide. Here y³ changes sign, so the point is neither a minimum nor a maximum.",
} as const;

/**
 * A function's level curves with its critical points marked: pick one and
 * see the Hessian there, its determinant and eigenvalues, the second
 * derivative test's verdict, and the level curves of the second-order
 * Taylor polynomial about it, ellipses at a minimum or maximum and
 * hyperbolas at a saddle. Built for the lesson on the Hessian.
 */
export function CriticalPoints() {
  const [name, setName] = useState<CriticalName>("Cubic");
  const [k, setK] = useState(0);
  const c = CRITICAL_FUNCTIONS[name];
  const at = criticalAt(name, Math.min(k, c.critical.length - 1));
  const q = quadraticAt(name, Math.min(k, c.critical.length - 1));
  const [x, y] = at.point;
  const near = { xMin: x - NEAR, xMax: x + NEAR, yMin: y - NEAR, yMax: y + NEAR };
  const pick = (n: CriticalName) => {
    setName(n);
    setK(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={CRITICAL_NAMES} value={name} onChange={pick} />
      <Choice
        label="Critical point"
        options={c.critical.map((_, j) => j)}
        value={Math.min(k, c.critical.length - 1)}
        onChange={setK}
        render={(j) => showVec(c.critical[j])}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          every={1}
          label={`Level curves of f = ${c.text}, faint, with its critical points as dots. About the chosen point, (${show(x)}, ${show(y)}), solid curves are the level curves of its second-order Taylor polynomial.`}
        >
          {(p) => (
            <>
              {c.levels.map((v) => (
                <path
                  key={v}
                  d={segmentsPath(levelCurve(c.f, v, BOX), p)}
                  className="fill-none stroke-ink-faint"
                  strokeWidth={1}
                />
              ))}
              {RINGS.map((r) => (
                <path
                  key={r}
                  d={segmentsPath(levelCurve(q, at.value + r, near, 40), p)}
                  className="fill-none stroke-link"
                  strokeWidth={1.5}
                />
              ))}
              {c.critical.map(([u, v], j) => (
                <circle
                  key={j}
                  cx={p.x(u)}
                  cy={p.y(v)}
                  r={j === k ? 5 : 3.5}
                  className={j === k ? "fill-ink" : "fill-ink-secondary"}
                />
              ))}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="f(a)">
            {show(at.value)}
          </Reading>
          <Reading code label="∇f(a)">
            {showVec(at.grad)}
          </Reading>
          <div className="flex items-center gap-2">
            <span className="text-ink-faint">H</span>
            <MatrixGrid label="The Hessian at the point" rows={at.hessian.map((r) => r.map((v) => show(v)))} />
          </div>
          <Reading code label="det H">
            {show(at.det)}
          </Reading>
          <Reading code label="Eigenvalues">
            {`${show(at.eigen[0])}, ${show(at.eigen[1])}`}
          </Reading>
          <Reading label="Second derivative test">{at.kind}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {VERDICT[at.kind]}
      </p>
    </div>
  );
}
