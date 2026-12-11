"use client";

import type { Projector } from "./plane";

/**
 * A vector drawn on a Plane as an arrow from one point to another, in
 * plane coordinates, with an optional name at its tip. A vector of length
 * 0 is a dot. `dashed` tells one arrow from another without colour alone.
 */
export function Arrow({
  p,
  from,
  to,
  name,
  className = "stroke-ink-secondary fill-ink-secondary",
  dashed = false,
  width = 2,
}: {
  p: Projector;
  from: readonly [number, number];
  to: readonly [number, number];
  name?: string;
  className?: string;
  dashed?: boolean;
  width?: number;
}) {
  const [x1, y1, x2, y2] = [p.x(from[0]), p.y(from[1]), p.x(to[0]), p.y(to[1])];
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 1) return <circle cx={x2} cy={y2} r={3} className={className} />;
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const head = Math.min(9, length / 2);
  const [bx, by] = [x2 - ux * head, y2 - uy * head];
  const half = head * 0.45;
  return (
    <g className={className}>
      <line x1={x1} y1={y1} x2={bx} y2={by} strokeWidth={width} strokeDasharray={dashed ? "5 4" : undefined} />
      <polygon
        points={`${x2},${y2} ${bx - uy * half},${by + ux * half} ${bx + uy * half},${by - ux * half}`}
        strokeWidth={0}
      />
      {name ? (
        <text
          x={x2 + ux * 6 + (uy === 0 ? 0 : 6)}
          y={y2 + uy * 6 + (ux === 0 ? 4 : -4)}
          strokeWidth={0}
          className="font-mono text-mono-label"
        >
          {name}
        </text>
      ) : null}
    </g>
  );
}

/**
 * The names of arrows drawn together. Where tips meet, the first arrow there
 * carries every name ("x = Ax") and the others none, so that no name is
 * drawn over another. An arrow not drawn has no name.
 */
export function tipNames(
  arrows: readonly (readonly [readonly [number, number], string | undefined])[],
): (string | undefined)[] {
  const names = arrows.map(([, name]) => name);
  const meet = (a: readonly [number, number], b: readonly [number, number]) =>
    Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  arrows.forEach(([tip, name], i) => {
    if (!name) return;
    const first = arrows.findIndex(([other, n]) => n !== undefined && meet(other, tip));
    if (first < i) {
      names[first] = `${names[first]} = ${name}`;
      names[i] = undefined;
    }
  });
  return names;
}
