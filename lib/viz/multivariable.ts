/**
 * Calculus in several variables for the visuals of Multivariable and matrix
 * calculus: level curves found by marching squares, gradients and
 * directional derivatives, linearisation, the chain rule along a path,
 * critical points, the least squares bowl, a computational graph's forward
 * and backward passes, dual numbers, gradient descent on a valley,
 * Lagrange's condition on a circle, and polar cells. Pure, and safe to
 * send to the browser; tests/unit/viz-multivariable.test.ts checks every
 * number shown against Python.
 */

export type Point = readonly [number, number];
export type Segment = readonly [Point, Point];
export type Box = { xMin: number; xMax: number; yMin: number; yMax: number };

/** A number for a readout: whole numbers as they are, others to two decimals, with a true minus sign. */
export function show(x: number, places = 2): string {
  const r = Number(x.toFixed(places));
  const v = Object.is(r, -0) ? 0 : r;
  return String(v).replace("-", "−");
}

/** A vector for a readout: (2, −1.5). */
export const showVec = (v: readonly number[], places = 2) => `(${v.map((x) => show(x, places)).join(", ")})`;

/**
 * The level curve f = c across a box, by marching squares on an n by n
 * grid: in each cell whose corners straddle c, the segment joining the
 * points on its edges where f, read as straight between corners, is c.
 */
export function levelCurve(f: (x: number, y: number) => number, c: number, box: Box, n = 60): Segment[] {
  const dx = (box.xMax - box.xMin) / n;
  const dy = (box.yMax - box.yMin) / n;
  const value = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => f(box.xMin + i * dx, box.yMin + j * dy) - c),
  );
  const out: Segment[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const corners: [number, number, number][] = [
        [i, j, value[i][j]],
        [i + 1, j, value[i + 1][j]],
        [i + 1, j + 1, value[i + 1][j + 1]],
        [i, j + 1, value[i][j + 1]],
      ];
      const crossings: Point[] = [];
      for (let k = 0; k < 4; k++) {
        const [i1, j1, v1] = corners[k];
        const [i2, j2, v2] = corners[(k + 1) % 4];
        if ((v1 < 0 && v2 >= 0) || (v1 >= 0 && v2 < 0)) {
          const t = v1 / (v1 - v2);
          crossings.push([box.xMin + (i1 + t * (i2 - i1)) * dx, box.yMin + (j1 + t * (j2 - j1)) * dy]);
        }
      }
      if (crossings.length === 2) out.push([crossings[0], crossings[1]]);
      else if (crossings.length === 4) {
        out.push([crossings[0], crossings[1]]);
        out.push([crossings[2], crossings[3]]);
      }
    }
  }
  return out;
}

/** SVG path data for segments, given the projector of a Plane. */
export function segmentsPath(segments: readonly Segment[], p: { x: (v: number) => number; y: (v: number) => number }) {
  return segments
    .map(
      ([[x1, y1], [x2, y2]]) =>
        `M${p.x(x1).toFixed(1)},${p.y(y1).toFixed(1)}L${p.x(x2).toFixed(1)},${p.y(y2).toFixed(1)}`,
    )
    .join("");
}

/* Partial derivatives and the gradient. */

export type Surface = {
  /** The formula, as the readout writes it. */
  text: string;
  /** The same in Python, for the tests. */
  python: string;
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  /** The level curves drawn. */
  levels: number[];
};

export const SURFACES = {
  Bowl: {
    text: "x² + y²",
    python: "lambda x, y: x ** 2 + y ** 2",
    f: (x, y) => x * x + y * y,
    grad: (x, y) => [2 * x, 2 * y],
    levels: [0.5, 1, 2, 3, 4, 6, 8],
  },
  Saddle: {
    text: "x² − y²",
    python: "lambda x, y: x ** 2 - y ** 2",
    f: (x, y) => x * x - y * y,
    grad: (x, y) => [2 * x, -2 * y],
    levels: [-4, -2, -1, 0, 1, 2, 4],
  },
  Product: {
    text: "xy",
    python: "lambda x, y: x * y",
    f: (x, y) => x * y,
    grad: (x, y) => [y, x],
    levels: [-3, -2, -1, -0.5, 0.5, 1, 2, 3],
  },
  Plane: {
    text: "x + 2y",
    python: "lambda x, y: x + 2 * y",
    f: (x, y) => x + 2 * y,
    grad: () => [1, 2],
    levels: [-6, -4, -2, 0, 2, 4, 6],
  },
} satisfies Record<string, Surface>;
export type SurfaceName = keyof typeof SURFACES;
export const SURFACE_NAMES = Object.keys(SURFACES) as SurfaceName[];

/** The angles a direction can take, in degrees. */
export const ANGLES = Array.from({ length: 24 }, (_, k) => 15 * k);

/** What the gradient visual shows at a point, for a direction at an angle in degrees. */
export function gradientAt(name: SurfaceName, x: number, y: number, degrees: number) {
  const s = SURFACES[name];
  const g = s.grad(x, y);
  const u: [number, number] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  const length = Math.hypot(g[0], g[1]);
  const rate = g[0] * u[0] + g[1] * u[1];
  const angle = length === 0 ? null : (Math.acos(Math.max(-1, Math.min(1, rate / length))) * 180) / Math.PI;
  return { value: s.f(x, y), grad: g, length, u, rate, angle };
}
