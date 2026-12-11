"use client";

import { useState } from "react";
import { vecText } from "@/lib/viz/linear";
import { SUBSET_NAMES, SUBSET_SCALARS, type SubsetName, subspaceTest } from "@/lib/viz/spaces";
import { Arrow, tipNames } from "./arrow";
import { Choice, Readout, Reading } from "./controls";
import { Plane } from "./plane";

const yes = (ok: boolean) => (ok ? "yes" : "no");

/**
 * The subspace test on sets in the plane: pick a set, and see two of its
 * vectors u and v, their sum, and c times u, each marked in the set or
 * out of it, with whether 0 is in it. A set passes when all three hold.
 * Built for the lesson on vector spaces and subspaces.
 */
export function SubspaceTest() {
  const [name, setName] = useState<SubsetName>("The line y = 2x");
  const [c, setC] = useState<(typeof SUBSET_SCALARS)[number]>(-1);
  const t = subspaceTest(name, c);
  // Arrows whose tips meet share one name, so no two names are drawn over each other.
  const names = tipNames([
    [t.u, "u"],
    [t.v, "v"],
    [t.sum, "u + v"],
    [t.scaled, "cu"],
  ]);
  const passes = t.zero && t.sumIn && t.scaledIn;

  return (
    <div className="flex flex-col gap-4">
      <Choice label="Set" options={SUBSET_NAMES} value={name} onChange={setName} />
      <Choice code label="c" options={SUBSET_SCALARS} value={c} onChange={setC} />
      <div className="flex flex-wrap items-start gap-6">
        <Plane
          view={{ xMin: -5, xMax: 5, yMin: -5, yMax: 5 }}
          every={1}
          label={`${name}, with u = ${vecText(t.u)}, v = ${vecText(t.v)}, their sum ${vecText(t.sum)} and ${c} times u, ${vecText(t.scaled)}.`}
        >
          {(p) => (
            <>
              {name === "The line y = 2x" || name === "The line y = 2x + 1" ? (
                <line
                  x1={p.x(-5)}
                  y1={p.y(name === "The line y = 2x" ? -10 : -9)}
                  x2={p.x(5)}
                  y2={p.y(name === "The line y = 2x" ? 10 : 11)}
                  className="stroke-active-ink"
                  strokeWidth={3}
                  strokeOpacity={0.5}
                />
              ) : null}
              {name === "Both axes" ? (
                <>
                  <line
                    x1={p.x(-5)}
                    y1={p.y(0)}
                    x2={p.x(5)}
                    y2={p.y(0)}
                    className="stroke-active-ink"
                    strokeWidth={3}
                    strokeOpacity={0.5}
                  />
                  <line
                    x1={p.x(0)}
                    y1={p.y(-5)}
                    x2={p.x(0)}
                    y2={p.y(5)}
                    className="stroke-active-ink"
                    strokeWidth={3}
                    strokeOpacity={0.5}
                  />
                </>
              ) : null}
              {name === "The upper half" || name === "The whole plane" ? (
                <rect
                  x={p.x(-5)}
                  y={p.y(5)}
                  width={p.x(5) - p.x(-5)}
                  height={p.y(name === "The upper half" ? 0 : -5) - p.y(5)}
                  className="fill-active-fill"
                  fillOpacity={0.5}
                />
              ) : null}
              {name === "Only the origin" ? <circle cx={p.x(0)} cy={p.y(0)} r={5} className="fill-active-ink" /> : null}
              <Arrow
                p={p}
                from={[0, 0]}
                to={t.u}
                name={names[0]}
                className="stroke-ink-secondary fill-ink-secondary"
                width={1.5}
              />
              <Arrow
                p={p}
                from={[0, 0]}
                to={t.v}
                name={names[1]}
                className="stroke-ink-secondary fill-ink-secondary"
                width={1.5}
              />
              <Arrow p={p} from={[0, 0]} to={t.sum} name={names[2]} className="stroke-link fill-link" />
              <Arrow p={p} from={[0, 0]} to={t.scaled} name={names[3]} className="stroke-link fill-link" dashed />
            </>
          )}
        </Plane>
        <Readout className="flex min-w-0 flex-col gap-2">
          <Reading label="0 in the set">{yes(t.zero)}</Reading>
          <Reading code label={`u + v = ${vecText(t.sum)} in it`}>
            {yes(t.sumIn)}
          </Reading>
          <Reading code label={`${c}u = ${vecText(t.scaled)} in it`}>
            {yes(t.scaledIn)}
          </Reading>
          <Reading label="Subspace">{passes ? "passes these checks" : "no"}</Reading>
        </Readout>
      </div>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {passes
          ? name === "The upper half" || name === "Both axes"
            ? "These particular vectors pass, but other choices fail: try another c or think of other vectors in the set. One failure is enough to rule a set out."
            : `${name} holds 0, and sums and multiples of its vectors stay in it. It is a subspace: this test passes for every u, v and c, not only the ones shown.`
          : !t.zero
            ? `${name} does not hold 0, so it cannot be a subspace: every subspace holds 0 times any of its vectors.`
            : !t.sumIn
              ? `u and v are in the set, but u + v is not: it is not closed under addition, so it is not a subspace.`
              : `u is in the set, but ${c}u is not: it is not closed under scaling, so it is not a subspace.`}
      </p>
    </div>
  );
}
