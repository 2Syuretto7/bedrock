"use client";

import { useState } from "react";
import {
  ANGLES,
  gradientAt,
  levelCurve,
  segmentsPath,
  show,
  showVec,
  SURFACE_NAMES,
  SURFACES,
  type SurfaceName,
} from "@/lib/viz/multivariable";
import { Arrow } from "./arrow";
import { Choice, Readout, Reading, Slider } from "./controls";
import { Plane } from "./plane";

const BOX = { xMin: -3, xMax: 3, yMin: -3, yMax: 3 };

/**
 * A function of two variables drawn as a map of its level curves: pick a
 * point and a direction, and see the gradient there, at right angles to
 * the level curve through the point, and the rate D_u f = ∇f · u at which
 * f changes along the direction, largest along ∇f itself. Built for the
 * lesson on partial derivatives and the gradient.
 */
export function GradientCompass() {
  const [name, setName] = useState<SurfaceName>("Bowl");
  const [x, setX] = useState(1);
  const [y, setY] = useState(1);
  const [degrees, setDegrees] = useState(0);
  const s = SURFACES[name];
  const at = gradientAt(name, x, y, degrees);
  // The gradient is drawn at half its length, so it fits; the direction u at full length 1.
  const tip: [number, number] = [x + at.grad[0] / 2, y + at.grad[1] / 2];
  const ahead: [number, number] = [x + at.u[0], y + at.u[1]];
  const through = levelCurve(s.f, at.value, BOX);

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Function" options={SURFACE_NAMES} value={name} onChange={setName} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Slider code label="x" value={x} min={-2} max={2} step={0.5} onChange={setX} display={show(x)} />
        <Slider code label="y" value={y} min={-2} max={2} step={0.5} onChange={setY} display={show(y)} />
        <Slider
          label="Direction"
          value={ANGLES.indexOf(degrees)}
          min={0}
          max={ANGLES.length - 1}
          onChange={(k) => setDegrees(ANGLES[k])}
          display={`${degrees}°`}
        />
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={BOX}
          every={1}
          label={`Level curves of f = ${s.text}, faint, with the one through (${show(x)}, ${show(y)}) drawn solid, the gradient there as a solid arrow at half its length, and the direction u as a dashed arrow.`}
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
              <path d={segmentsPath(through, p)} className="fill-none stroke-link" strokeWidth={2} />
              <Arrow
                p={p}
                from={[x, y]}
                to={ahead}
                name="u"
                className="stroke-ink-secondary fill-ink-secondary"
                dashed
              />
              <Arrow p={p} from={[x, y]} to={tip} name="∇f" className="stroke-ink fill-ink" />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="f(x, y)">
            {`${s.text} = ${show(at.value)}`}
          </Reading>
          <Reading code label="∂f/∂x, ∂f/∂y">
            {`${show(at.grad[0])}, ${show(at.grad[1])}`}
          </Reading>
          <Reading code label="∇f">
            {showVec(at.grad)}
          </Reading>
          <Reading code label="|∇f|">
            {show(at.length)}
          </Reading>
          <Reading code label="u">
            {showVec(at.u)}
          </Reading>
          <Reading code label="D_u f = ∇f · u">
            {show(at.rate)}
          </Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {at.angle === null
          ? "The gradient is 0 here: the point is flat, f changes at rate 0 in every direction, and no direction is steepest."
          : at.angle < 0.5
            ? `u points along the gradient, the steepest way up: f rises at rate |∇f| = ${show(at.length)}, faster than in any other direction.`
            : at.angle > 179.5
              ? `u points against the gradient, the steepest way down: f falls at rate ${show(at.length)}.`
              : Math.abs(at.angle - 90) < 0.5
                ? "u is at right angles to the gradient, along the level curve: f does not change at all to first order."
                : `u is ${show(at.angle, 0)}° from the gradient, so f changes at rate |∇f| cos ${show(at.angle, 0)}° = ${show(at.rate)}.`}
      </p>
    </div>
  );
}
