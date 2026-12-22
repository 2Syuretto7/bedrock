"use client";

import { useState } from "react";
import { PENALTIES, show, SHRINK_WEIGHTS, shrunk, type Penalty } from "@/lib/viz/optimisation";
import { Choice, Label, Slider } from "./controls";
import { Plane } from "./plane";

const VIEW = { xMin: 0, xMax: 5, yMin: -3, yMax: 4 };
const LINES = [
  { className: "stroke-ink", words: "solid" },
  { className: "stroke-link", words: "solid, in colour" },
  { className: "stroke-ink", dash: "6 3", words: "dashed" },
  { className: "stroke-ink-secondary", dash: "2 3", words: "dotted" },
];
const SUB = ["₁", "₂", "₃", "₄"];

/**
 * Four weights as the price λ of a penalty rises, for a problem whose
 * columns are orthonormal: ridge divides every weight by 1 + λ, and the
 * lasso moves each towards 0 by λ and leaves it there. A table gives both
 * penalties' weights at the chosen λ. Built for the lesson on
 * regularisation.
 */
export function ShrinkagePaths() {
  const [penalty, setPenalty] = useState<Penalty>("Lasso");
  const [lambda, setLambda] = useState(1);
  const zeros = SHRINK_WEIGHTS.filter((z) => shrunk("Lasso", z, lambda) === 0).length;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Penalty" options={PENALTIES} value={penalty} onChange={setPenalty} />
      <Slider code label="λ" value={lambda} min={0} max={5} step={0.25} onChange={setLambda} display={show(lambda)} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={VIEW}
          label={`Four weights against the price λ from 0 to 5, under ${penalty === "Ridge" ? "ridge" : "the lasso"}. At λ = ${show(lambda)} they are ${SHRINK_WEIGHTS.map((z) => show(shrunk(penalty, z, lambda))).join(", ")}.`}
        >
          {(p) => (
            <>
              <line
                x1={p.x(lambda)}
                x2={p.x(lambda)}
                y1={p.y(4)}
                y2={p.y(-3)}
                className="stroke-ink-faint"
                strokeDasharray="1 3"
              />
              {SHRINK_WEIGHTS.map((z, i) => (
                <g key={z}>
                  <path
                    d={p.path((l) => shrunk(penalty, z, l))}
                    fill="none"
                    className={LINES[i].className}
                    strokeWidth={2}
                    strokeDasharray={LINES[i].dash}
                  />
                  <circle cx={p.x(lambda)} cy={p.y(shrunk(penalty, z, lambda))} r={3.5} className="fill-ink" />
                </g>
              ))}
            </>
          )}
        </Plane>
        <table aria-live="polite" className="font-mono text-small text-ink">
          <thead>
            <tr>
              {["Weight", "λ = 0", ...PENALTIES].map((head) => (
                <th key={head} scope="col" className="pr-4 pb-2 text-left font-normal">
                  <Label code={head.startsWith("λ")}>{head}</Label>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SHRINK_WEIGHTS.map((z, i) => (
              <tr key={z}>
                <th scope="row" className="pr-4 pb-1 text-left font-normal">
                  w{SUB[i]}
                </th>
                <td className="pr-4 pb-1">{show(z)}</td>
                {PENALTIES.map((name) => (
                  <td key={name} className="pr-4 pb-1">
                    {show(shrunk(name, z, lambda))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {lambda === 0
          ? "With no price, both give the least-squares weights."
          : `At this price the lasso has set ${zeros === 0 ? "no weights" : zeros === 1 ? "1 weight" : `${zeros} weights`} to 0, and ridge has divided each by ${show(1 + lambda)} and set none.`}{" "}
        In the picture {SHRINK_WEIGHTS.map((_, i) => `w${SUB[i]} is ${LINES[i].words}`).join(", ")}.
      </p>
    </div>
  );
}
