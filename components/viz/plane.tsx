"use client";

import { type ReactNode, useId } from "react";
import { curvePath, type Rule, type View } from "@/lib/viz/graphs";

export type Projector = {
  x: (v: number) => number;
  y: (v: number) => number;
  /** SVG path data for a function's curve across the view. */
  path: (f: Rule) => string;
};

/**
 * A coordinate plane drawn in hairlines, as the lessons' other visuals are:
 * a grid at every whole number, the two axes in ink, and mono numbers along
 * them. What is drawn on it comes from the children, given a projector from
 * coordinates to the picture.
 */
export function Plane({
  view,
  label,
  children,
  size = 300,
  every = 1,
}: {
  view: View;
  label: string;
  children: (p: Projector) => ReactNode;
  size?: number;
  /** Numbers along the axes at every this many units. */
  every?: number;
}) {
  const clip = `plane${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const pad = 22;
  const w = size;
  const h = (size * (view.yMax - view.yMin)) / (view.xMax - view.xMin);
  const x = (v: number) => pad + ((v - view.xMin) / (view.xMax - view.xMin)) * w;
  const y = (v: number) => pad + ((view.yMax - v) / (view.yMax - view.yMin)) * h;
  const xs = Array.from({ length: view.xMax - view.xMin + 1 }, (_, k) => view.xMin + k);
  const ys = Array.from({ length: view.yMax - view.yMin + 1 }, (_, k) => view.yMin + k);
  const p: Projector = { x, y, path: (f) => curvePath(f, view, x, y) };

  return (
    <svg
      viewBox={`0 0 ${w + 2 * pad} ${h + 2 * pad}`}
      role="img"
      aria-label={label}
      className="w-full max-w-[360px] text-ink-faint"
    >
      <defs>
        <clipPath id={clip}>
          <rect x={pad} y={pad} width={w} height={h} />
        </clipPath>
      </defs>
      {xs.map((v) => (
        <line key={`x${v}`} x1={x(v)} x2={x(v)} y1={pad} y2={pad + h} stroke="currentColor" strokeOpacity={0.35} />
      ))}
      {ys.map((v) => (
        <line key={`y${v}`} x1={pad} x2={pad + w} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.35} />
      ))}
      {view.yMin <= 0 && view.yMax >= 0 ? (
        <line x1={pad} x2={pad + w} y1={y(0)} y2={y(0)} className="stroke-ink-secondary" />
      ) : null}
      {view.xMin <= 0 && view.xMax >= 0 ? (
        <line x1={x(0)} x2={x(0)} y1={pad} y2={pad + h} className="stroke-ink-secondary" />
      ) : null}
      {xs
        .filter((v) => v !== 0 && v % every === 0)
        .map((v) => (
          <text
            key={`lx${v}`}
            x={x(v)}
            y={Math.min(Math.max(y(0) + 13, pad + 11), pad + h + 15)}
            textAnchor="middle"
            className="fill-current font-mono text-mono-label"
          >
            {String(v).replace("-", "−")}
          </text>
        ))}
      {ys
        .filter((v) => v !== 0 && v % every === 0)
        .map((v) => (
          <text
            key={`ly${v}`}
            x={Math.min(Math.max(x(0) - 5, pad - 4), pad + w - 4)}
            y={y(v) + 4}
            textAnchor="end"
            className="fill-current font-mono text-mono-label"
          >
            {String(v).replace("-", "−")}
          </text>
        ))}
      <g clipPath={`url(#${clip})`}>{children(p)}</g>
    </svg>
  );
}
