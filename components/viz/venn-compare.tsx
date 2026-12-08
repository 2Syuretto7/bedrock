"use client";

import { type ReactNode, useId, useState } from "react";
import {
  elementsOf,
  type Region,
  REGIONS,
  regionElements,
  regionWords,
  VENN_EXPRESSIONS,
  VENN_SETS,
  vennExpression,
} from "@/lib/viz/discrete";
import { Choice, Label } from "./controls";

const TEXTS = VENN_EXPRESSIONS.map((e) => e.text);

const CIRCLES = { A: { cx: 92, cy: 82 }, B: { cx: 148, cy: 82 }, C: { cx: 120, cy: 130 } } as const;
const R = 52;

/** Wraps a shape so that it shows only inside, or only outside, one circle. */
function within(name: keyof typeof CIRCLES, inside: boolean, ids: { clip: string; mask: string }, child: ReactNode) {
  return inside ? (
    <g clipPath={`url(#${ids.clip}${name})`}>{child}</g>
  ) : (
    <g mask={`url(#${ids.mask}${name})`}>{child}</g>
  );
}

/** Three circles in a box, with the regions of a set filled. */
function Venn({ label, shaded }: { label: string; shaded: (r: Region) => boolean }) {
  const base = `venn${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ids = { clip: `${base}c`, mask: `${base}m` };
  const filled = REGIONS.filter(shaded);
  return (
    <svg
      viewBox="0 0 240 200"
      role="img"
      aria-label={`${label}: ${filled.length ? filled.map(regionWords).join("; ") : "nothing"} filled`}
      className="w-full max-w-[280px]"
    >
      <defs>
        {(Object.keys(CIRCLES) as (keyof typeof CIRCLES)[]).map((name) => (
          <g key={name}>
            <clipPath id={`${ids.clip}${name}`}>
              <circle cx={CIRCLES[name].cx} cy={CIRCLES[name].cy} r={R} />
            </clipPath>
            <mask id={`${ids.mask}${name}`}>
              <rect x="0" y="0" width="240" height="200" fill="white" />
              <circle cx={CIRCLES[name].cx} cy={CIRCLES[name].cy} r={R} fill="black" />
            </mask>
          </g>
        ))}
      </defs>
      {filled.map((r) => (
        <g key={`${r.a}${r.b}${r.c}`}>
          {within(
            "A",
            r.a,
            ids,
            within(
              "B",
              r.b,
              ids,
              within("C", r.c, ids, <rect x="6" y="6" width="228" height="188" className="fill-active-fill" />),
            ),
          )}
        </g>
      ))}
      <rect x="6" y="6" width="228" height="188" className="fill-none stroke-ink-faint" />
      {(Object.keys(CIRCLES) as (keyof typeof CIRCLES)[]).map((name) => (
        <circle
          key={name}
          cx={CIRCLES[name].cx}
          cy={CIRCLES[name].cy}
          r={R}
          className="fill-none stroke-ink-secondary"
        />
      ))}
      <text x="14" y="24" className="fill-ink-secondary font-mono text-[12px]">
        U
      </text>
      <text x="50" y="50" className="fill-ink font-mono text-[13px]">
        A
      </text>
      <text x="182" y="50" className="fill-ink font-mono text-[13px]">
        B
      </text>
      <text x="116" y="196" className="fill-ink font-mono text-[13px]" dy="-6">
        C
      </text>
    </svg>
  );
}

/**
 * Two sets built from A, B and C, side by side as Venn diagrams with their
 * regions filled, and the numbers from 1 to 20 in each. Two sets are equal
 * exactly when the same regions are filled, which is how De Morgan's laws
 * and the distributive laws can be seen; a region filled on one side only
 * gives a number in one set and not the other. Built for the lesson on sets.
 */
export function VennCompare() {
  const [left, setLeft] = useState("U − (A ∪ B)");
  const [right, setRight] = useState("(U − A) ∩ (U − B)");
  const l = vennExpression(left);
  const r = vennExpression(right);
  const differ = REGIONS.filter((g) => l.holds(g) !== r.holds(g));
  const witness = differ.length ? regionElements(differ[0])[0] : null;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-small text-ink-secondary">
        U is the numbers 1 to 20; A is {VENN_SETS.A.words}, B {VENN_SETS.B.words}, and C {VENN_SETS.C.words}.
      </p>
      <Choice label="Left" options={TEXTS} value={left} onChange={setLeft} />
      <Choice label="Right" options={TEXTS} value={right} onChange={setRight} />
      <div className="grid gap-4 sm:grid-cols-2">
        {[l, r].map((e, i) => (
          <div key={i} className="flex min-w-0 flex-col gap-2">
            <Label>{i === 0 ? "Left" : "Right"}</Label>
            <p className="font-mono text-small text-ink">{e.text}</p>
            <Venn label={e.text} shaded={e.holds} />
            <p className="font-mono text-small break-words text-ink-secondary">{`{${elementsOf(e).join(", ")}}`}</p>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Each region, its numbers, and whether each side holds it</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-ink-faint">
              <th scope="col" className="py-1 pr-3 font-normal">
                Region
              </th>
              <th scope="col" className="py-1 pr-3 font-normal">
                Numbers
              </th>
              <th scope="col" className="py-1 pr-3 font-normal">
                Left
              </th>
              <th scope="col" className="py-1 font-normal">
                Right
              </th>
            </tr>
          </thead>
          <tbody>
            {REGIONS.map((g) => {
              const odd = l.holds(g) !== r.holds(g);
              return (
                <tr
                  key={`${g.a}${g.b}${g.c}`}
                  className={`border-b border-hairline ${odd ? "bg-active-fill text-active-ink" : "text-ink"}`}
                >
                  <th scope="row" className="py-1 pr-3 text-left font-normal">
                    {regionWords(g)}
                  </th>
                  <td className="py-1 pr-3">{regionElements(g).join(", ")}</td>
                  <td className="py-1 pr-3">{l.holds(g) ? "in" : "out"}</td>
                  <td className="py-1">{r.holds(g) ? "in" : "out"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {differ.length === 0
          ? `Equal: the same regions are filled, so ${left} = ${right} whatever sets A, B and C are, not only these.`
          : `Not equal: ${differ.length === 1 ? "one region is" : `${differ.length} regions are`} in one side and not the other, marked in the table. ${witness} is in ${l.holds(differ[0]) ? left : right} but not in ${l.holds(differ[0]) ? right : left}.`}
      </p>
    </div>
  );
}
