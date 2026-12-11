"use client";

import { useState } from "react";
import { qText, vecText } from "@/lib/viz/linear";
import { GS_NAMES, GS_PAIRS, type GsName, gramSchmidt2, qNum, qVecText, rootText } from "@/lib/viz/spaces";
import { Arrow, tipNames } from "./arrow";
import { Choice, Readout, Reading, Steps } from "./controls";
import { Plane } from "./plane";

const WORDS = [
  "Start with two independent vectors a₁ and a₂.",
  "Keep the direction of a₁, and find the part of a₂ along it: its projection onto a₁.",
  "Take that part away. What is left, b₂ = a₂ minus its projection, is perpendicular to a₁.",
  "Divide each by its length: q₁ and q₂ are perpendicular unit vectors spanning the same plane, and A = QR.",
];

/**
 * Gram–Schmidt on two vectors of the plane, step by step: keep a₁, take
 * from a₂ its part along a₁, and divide both by their lengths. The
 * readout gives the projection, b₂, the check that b₂ · a₁ = 0, and the
 * entries of R. Built for the lesson on orthonormal bases and QR.
 */
export function GramSchmidtSteps() {
  const [name, setName] = useState<GsName>("(3, 1) then (2, 2)");
  const [step, setStep] = useState(0);
  const [a1, a2] = GS_PAIRS[name];
  const g = gramSchmidt2(a1, a2);
  const proj: [number, number] = [qNum(g.projection[0]), qNum(g.projection[1])];
  const b2: [number, number] = [qNum(g.b2[0]), qNum(g.b2[1])];
  const l1 = Math.hypot(...a1);
  const l2 = Math.hypot(...b2);
  const q1: [number, number] = [a1[0] / l1, a1[1] / l1];
  const q2: [number, number] = [b2[0] / l2, b2[1] / l2];

  // Arrows that end at one point, such as a unit a₁ and q₁, share one name.
  const names = tipNames([
    [a1, "a₁"],
    [a2, "a₂"],
    [proj, step >= 1 ? "projection" : undefined],
    [b2, step >= 2 ? "b₂" : undefined],
    [q1, step >= 3 ? "q₁" : undefined],
    [q2, step >= 3 ? "q₂" : undefined],
  ]);

  const choose = (next: GsName) => {
    setName(next);
    setStep(0);
  };

  return (
    <div className="flex flex-col gap-4">
      <Choice code label="a₁ then a₂" options={GS_NAMES} value={name} onChange={choose} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -4, xMax: 4, yMin: -4, yMax: 4 }}
          every={1}
          label={`a₁ = ${vecText(a1)} and a₂ = ${vecText(a2)}. ${step >= 1 ? `The projection of a₂ onto a₁ is ${qVecText(g.projection)}. ` : ""}${step >= 2 ? `b₂ = ${qVecText(g.b2)}, perpendicular to a₁. ` : ""}${step >= 3 ? "q₁ and q₂ are unit vectors along a₁ and b₂." : ""}`}
        >
          {(p) => (
            <>
              <Arrow
                p={p}
                from={[0, 0]}
                to={a1}
                name={names[0]}
                className="stroke-ink-secondary fill-ink-secondary"
                width={step >= 3 ? 1 : 2}
              />
              <Arrow
                p={p}
                from={[0, 0]}
                to={a2}
                name={names[1]}
                className="stroke-ink-secondary fill-ink-secondary"
                width={step >= 3 ? 1 : 2}
              />
              {step >= 1 ? (
                <Arrow
                  p={p}
                  from={[0, 0]}
                  to={proj}
                  name={names[2]}
                  className="stroke-ink-faint fill-ink-faint"
                  dashed
                />
              ) : null}
              {step >= 2 ? (
                <Arrow p={p} from={[0, 0]} to={b2} name={names[3]} className="stroke-link fill-link" />
              ) : null}
              {step >= 2 ? (
                <Arrow p={p} from={proj} to={a2} className="stroke-link fill-link" dashed width={1} />
              ) : null}
              {step >= 3 ? (
                <>
                  <Arrow p={p} from={[0, 0]} to={q1} name={names[4]} className="stroke-ink fill-ink" />
                  <Arrow p={p} from={[0, 0]} to={q2} name={names[5]} className="stroke-ink fill-ink" />
                </>
              ) : null}
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading code label="(a₂ · a₁)/(a₁ · a₁)">
            {qText(g.along)}
          </Reading>
          {step >= 1 ? (
            <Reading code label="projection">
              {qVecText(g.projection)}
            </Reading>
          ) : null}
          {step >= 2 ? (
            <>
              <Reading code label="b₂">
                {qVecText(g.b2)}
              </Reading>
              <Reading code label="b₂ · a₁">
                {qText(g.check)}
              </Reading>
            </>
          ) : null}
          {step >= 3 ? (
            <>
              <Reading code label="r₁₁ = |a₁|">
                {rootText(g.r11Squared)}
              </Reading>
              <Reading code label="r₁₂ = q₁ · a₂">
                {rootText(g.r12Squared)}
              </Reading>
              <Reading code label="r₂₂ = |b₂|">
                {rootText(g.r22Squared)}
              </Reading>
            </>
          ) : null}
        </Readout>
      </div>
      <Steps step={step} count={WORDS.length} onStep={setStep} />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {WORDS[step]}
        {step >= 3 ? " R is upper triangular because q₁ is built from a₁ alone, so a₁ needs only q₁." : ""}
      </p>
    </div>
  );
}
