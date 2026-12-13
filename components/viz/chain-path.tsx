"use client";

import { useState } from "react";
import {
  alongPath,
  chainAt,
  levelCurve,
  PATH_NAMES,
  PATHS,
  type PathName,
  segmentsPath,
  show,
  showVec,
  SURFACE_NAMES,
  SURFACES,
  type SurfaceName,
  TIMES,
} from "@/lib/viz/multivariable";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };
const GRAPH = { xMin: -2, xMax: 2, yMin: -3, yMax: 4 };

/**
 * A point moving along a path across a function's level curves: at each
 * time t, its velocity γ′(t) and the gradient ∇f there, and beside them
 * the graph of f along the path against t, whose slope is ∇f · γ′(t), the
 * chain rule's f_x x′ + f_y y′. Built for the lesson on the chain rule in
 * many variables.
 */
export function ChainPath() {
  const [surface, setSurface] = useState<SurfaceName>("Bowl");
  const [path, setPath] = useState<PathName>("Parabola");
  const [k, setK] = useState(TIMES.indexOf(0.5));
  const t = TIMES[k];
  const s = SURFACES[surface];
  const at = chainAt(surface, path, t);
  const [x, y] = at.point;
  const trace = TIMES.length * 8;
  const route = Array.from({ length: trace + 1 }, (_, j) => PATHS[path].at(-2 + (4 * j) / trace));
  const value = alongPath(surface, path);
  const flat = Math.abs(at.rate) < 1e-9;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Choice label="Function" options={SURFACE_NAMES} value={surface} onChange={setSurface} />
        <Choice label="Path" options={PATH_NAMES} value={path} onChange={setPath} />
      </div>
      <Slider code label="t" value={k} min={0} max={TIMES.length - 1} onChange={setK} display={show(t)} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          every={1}
          label={`Level curves of f = ${s.text}, faint, and the path γ(t) = ${PATHS[path].text} for t from −2 to 2, with the point at t = ${show(t)}, its velocity as a dashed arrow, and the gradient there as a solid arrow at half its length.`}
        >
          {(p) => (
            <>
              {s.levels.map((c) => (
                <path
                  key={c}
                  d={segmentsPath(levelCurve(s.f, c, BOX), p)}
                  className="fill-none stroke-ink-faint"
                  strokeWidth={1}
                />
              ))}
              <path
                d={route.map(([u, v], j) => `${j === 0 ? "M" : "L"}${p.x(u).toFixed(1)},${p.y(v).toFixed(1)}`).join("")}
                className="fill-none stroke-link"
                strokeWidth={2}
              />
              <Arrow
                p={p}
                from={[x, y]}
                to={[x + at.velocity[0], y + at.velocity[1]]}
                name="γ′"
                className="stroke-ink-secondary fill-ink-secondary"
                dashed
              />
              <Arrow
                p={p}
                from={[x, y]}
                to={[x + at.grad[0] / 2, y + at.grad[1] / 2]}
                name="∇f"
                className="stroke-ink fill-ink"
              />
            </>
          )}
        </Plane>
        <div className="w-full max-w-[180px]">
          <Plane
            view={GRAPH}
            every={1}
            yUnit={2}
            size={160}
            label={`The graph of f(γ(t)) against t, with its tangent at t = ${show(t)}, of slope ${show(at.rate)}.`}
          >
            {(p) => (
              <>
                <path d={p.path(value)} className="fill-none stroke-link" strokeWidth={2} />
                <line
                  x1={p.x(t - 0.75)}
                  y1={p.y(at.value - 0.75 * at.rate)}
                  x2={p.x(t + 0.75)}
                  y2={p.y(at.value + 0.75 * at.rate)}
                  className="stroke-ink"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
                <circle cx={p.x(t)} cy={p.y(at.value)} r={4} className="fill-ink" />
              </>
            )}
          </Plane>
        </div>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="γ(t)">
            {showVec(at.point)}
          </Reading>
          <Reading code label="γ′(t) = (x′, y′)">
            {showVec(at.velocity)}
          </Reading>
          <Reading code label="∇f(γ(t))">
            {showVec(at.grad)}
          </Reading>
          <Reading code label="f(γ(t))">
            {show(at.value)}
          </Reading>
          <Reading code label="f_x x′ + f_y y′">
            {`${show(at.terms[0], 3)} + ${show(at.terms[1], 3)} = ${show(at.rate, 3)}`.replace("+ −", "− ")}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {flat
          ? `At t = ${show(t)} the velocity is at right angles to the gradient, along the level curve: f is not changing, and the graph is flat.`
          : `At t = ${show(t)}, f along the path is ${at.rate > 0 ? "rising" : "falling"} at rate ∇f · γ′ = ${show(at.rate, 3)}, the slope of the dashed tangent on the graph.`}
      </p>
    </div>
  );
}
