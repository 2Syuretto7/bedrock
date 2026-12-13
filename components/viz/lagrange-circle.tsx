"use client";

import { useState } from "react";
import {
  CONSTRAINED,
  CONSTRAINED_NAMES,
  constrainedAngles,
  constrainedAt,
  type ConstrainedName,
  levelCurve,
  segmentsPath,
  show,
  showVec,
} from "@/lib/viz/multivariable";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -2, xMax: 2, yMin: -2, yMax: 2 };
/**
 * How long the gradients are drawn: their directions alone, as their sizes
 * are in the readout, ∇f longer than ∇g so that both show when parallel.
 */
const LONG = 0.9;
const SHORT = 0.5;

const along = (from: readonly [number, number], v: readonly [number, number], length: number): [number, number] => {
  const size = Math.hypot(v[0], v[1]);
  return size === 0 ? [from[0], from[1]] : [from[0] + (length * v[0]) / size, from[1] + (length * v[1]) / size];
};

/**
 * A function's level curves with the constraint x² + y² = 1 drawn over
 * them: move round the circle and compare ∇f with the constraint's
 * gradient ∇g. Where f is largest or smallest on the circle the two are
 * parallel, ∇f = λ∇g, and the level curve through the point touches the
 * circle. Built for the lesson on constrained optimisation.
 */
export function LagrangeCircle() {
  const [name, setName] = useState<ConstrainedName>("Line");
  const angles = constrainedAngles(name);
  const [index, setIndex] = useState(0);
  const degrees = angles[Math.min(index, angles.length - 1)];
  const problem = CONSTRAINED[name];
  const at = constrainedAt(name, degrees);
  const pick = (n: ConstrainedName) => {
    setName(n);
    setIndex(0);
  };
  const circle = Array.from({ length: 121 }, (_, k) => [Math.cos((k * Math.PI) / 60), Math.sin((k * Math.PI) / 60)]);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={CONSTRAINED_NAMES} value={name} onChange={pick} />
      <p className="text-small text-ink-secondary">{`${problem.text}, on the circle x² + y² = 1`}</p>
      <Slider
        label="Angle round the circle"
        value={index}
        min={0}
        max={angles.length - 1}
        onChange={setIndex}
        display={`${show(degrees, 1)}°`}
      />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          every={1}
          label={`Level curves of ${problem.text}, faint, the unit circle, the point at ${show(degrees, 1)}° on it, the gradient of f there as a solid arrow and the gradient of the constraint as a dashed one, and the constrained maxima and minima as rings.`}
        >
          {(p) => (
            <>
              {problem.levels.map((c) => (
                <path
                  key={c}
                  d={segmentsPath(levelCurve(problem.f, c, BOX), p)}
                  className="fill-none stroke-ink-faint"
                  strokeWidth={1}
                />
              ))}
              <path
                d={segmentsPath(levelCurve(problem.f, at.value, BOX), p)}
                className="fill-none stroke-link"
                strokeWidth={1.5}
              />
              <polyline
                points={circle.map(([x, y]) => `${p.x(x)},${p.y(y)}`).join(" ")}
                className="fill-none stroke-ink"
                strokeWidth={2}
              />
              {problem.critical.map((c) => {
                const t = (c.degrees * Math.PI) / 180;
                return (
                  <circle
                    key={c.degrees}
                    cx={p.x(Math.cos(t))}
                    cy={p.y(Math.sin(t))}
                    r={6}
                    className="fill-none stroke-ink-secondary"
                    strokeWidth={1}
                  />
                );
              })}
              <Arrow
                p={p}
                from={at.point}
                to={along(at.point, at.gradG, SHORT)}
                name="∇g"
                className="stroke-ink-secondary fill-ink-secondary"
                dashed
              />
              <Arrow
                p={p}
                from={at.point}
                to={along(at.point, at.gradF, LONG)}
                name="∇f"
                className="stroke-ink fill-ink"
              />
              <circle cx={p.x(at.point[0])} cy={p.y(at.point[1])} r={3.5} className="fill-link" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="Point">
            {showVec(at.point, 3)}
          </Reading>
          <Reading code label="f">
            {show(at.value, 3)}
          </Reading>
          <Reading code label="∇f">
            {showVec(at.gradF, 3)}
          </Reading>
          <Reading code label="∇g">
            {showVec(at.gradG, 3)}
          </Reading>
          <Reading code label="Rate along the circle">
            {show(at.rate, 3)}
          </Reading>
          <Reading code label="λ">
            {at.kind === null ? "∇f is not parallel to ∇g" : show(at.lambda, 3)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.kind === null
          ? `∇f has a part along the circle, so moving round it ${at.rate > 0 ? "anticlockwise" : "clockwise"} raises f at rate ${show(Math.abs(at.rate), 3)}: this is not where f is largest or smallest on the circle.`
          : `∇f is parallel to ∇g: ∇f = λ∇g with λ = ${show(at.lambda, 3)}, the rate along the circle is 0, and the level curve through the point touches the circle. This is a constrained ${at.kind}, f = ${show(at.value, 3)}.`}{" "}
        The rings mark the constrained maxima and minima; the solid arrow is ∇f and the shorter dashed one ∇g, each
        drawn at a set length.
      </p>
    </div>
  );
}
