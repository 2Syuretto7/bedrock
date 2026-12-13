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

/* The derivative as a linear map. */

export type PlaneMap = {
  text: string;
  python: string;
  f: (x: number, y: number) => [number, number];
  jacobian: (x: number, y: number) => [[number, number], [number, number]];
};

export const PLANE_MAPS = {
  Squaring: {
    text: "(x² − y², 2xy)",
    python: "lambda x, y: [x ** 2 - y ** 2, 2 * x * y]",
    f: (x, y) => [x * x - y * y, 2 * x * y],
    jacobian: (x, y) => [
      [2 * x, -2 * y],
      [2 * y, 2 * x],
    ],
  },
  Bending: {
    text: "(x + y²/2, y + x²/2)",
    python: "lambda x, y: [x + y ** 2 / 2, y + x ** 2 / 2]",
    f: (x, y) => [x + (y * y) / 2, y + (x * x) / 2],
    jacobian: (x, y) => [
      [1, y],
      [x, 1],
    ],
  },
  Exponential: {
    text: "(eˣ cos y, eˣ sin y)",
    python: "lambda x, y: [math.exp(x) * math.cos(y), math.exp(x) * math.sin(y)]",
    f: (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)],
    jacobian: (x, y) => [
      [Math.exp(x) * Math.cos(y), -Math.exp(x) * Math.sin(y)],
      [Math.exp(x) * Math.sin(y), Math.exp(x) * Math.cos(y)],
    ],
  },
} satisfies Record<string, PlaneMap>;
export type PlaneMapName = keyof typeof PLANE_MAPS;
export const PLANE_MAP_NAMES = Object.keys(PLANE_MAPS) as PlaneMapName[];

/** The sizes of square the Jacobian visual offers, largest first. */
export const SQUARE_SIZES = [1, 0.5, 0.25, 0.1];

/** Steps along each side of the square, for drawing its image and measuring the gap. */
const SIDE = 12;

/** Offsets h around the edge of the square [0, size]², anticlockwise from its corner at the point. */
export function squareEdge(size: number): [number, number][] {
  const out: [number, number][] = [];
  const t = (k: number) => (size * k) / SIDE;
  for (let k = 0; k < SIDE; k++) out.push([t(k), 0]);
  for (let k = 0; k < SIDE; k++) out.push([size, t(k)]);
  for (let k = SIDE; k > 0; k--) out.push([t(k), size]);
  for (let k = SIDE; k > 0; k--) out.push([0, t(k)]);
  return out;
}

/**
 * What the Jacobian visual shows for a map at a point and a square of a
 * size: the image of the square's edge under the map and under its
 * linearisation f(a) + Jh, the Jacobian and its determinant, and the
 * largest gap between the two images, absolute and as a share of the
 * square's side.
 */
export function jacobianZoom(name: PlaneMapName, x: number, y: number, size: number) {
  const m = PLANE_MAPS[name];
  const fa = m.f(x, y);
  const j = m.jacobian(x, y);
  const edge = squareEdge(size);
  const curved = edge.map(([h1, h2]) => m.f(x + h1, y + h2));
  const straight = edge.map(([h1, h2]): [number, number] => [
    fa[0] + j[0][0] * h1 + j[0][1] * h2,
    fa[1] + j[1][0] * h1 + j[1][1] * h2,
  ]);
  const gap = Math.max(...curved.map((p, k) => Math.hypot(p[0] - straight[k][0], p[1] - straight[k][1])));
  const det = j[0][0] * j[1][1] - j[0][1] * j[1][0];
  return { fa, j, det, curved, straight, gap, ratio: gap / size };
}

/* The chain rule along a path. */

export type Path = {
  text: string;
  python: string;
  at: (t: number) => [number, number];
  velocity: (t: number) => [number, number];
};

export const PATHS = {
  Circle: {
    text: "(1.5 cos(πt/2), 1.5 sin(πt/2))",
    python: "lambda t: [1.5 * math.cos(math.pi * t / 2), 1.5 * math.sin(math.pi * t / 2)]",
    at: (t) => [1.5 * Math.cos((Math.PI * t) / 2), 1.5 * Math.sin((Math.PI * t) / 2)],
    velocity: (t) => [-0.75 * Math.PI * Math.sin((Math.PI * t) / 2), 0.75 * Math.PI * Math.cos((Math.PI * t) / 2)],
  },
  Line: {
    text: "(t, t/2 + 1/2)",
    python: "lambda t: [t, t / 2 + F(1, 2)]",
    at: (t) => [t, t / 2 + 0.5],
    velocity: () => [1, 0.5],
  },
  Parabola: {
    text: "(t, 1 − t²/2)",
    python: "lambda t: [t, 1 - t ** 2 / 2]",
    at: (t) => [t, 1 - (t * t) / 2],
    velocity: (t) => [1, -t],
  },
} satisfies Record<string, Path>;
export type PathName = keyof typeof PATHS;
export const PATH_NAMES = Object.keys(PATHS) as PathName[];

/** The times the chain rule visual offers, from −2 to 2 in quarters. */
export const TIMES = Array.from({ length: 17 }, (_, k) => -2 + k / 4);

/**
 * What the chain rule visual shows for a function along a path at time t:
 * the point γ(t), its velocity γ′(t), the gradient there, f(γ(t)), and the
 * rate d/dt f(γ(t)) = ∇f · γ′ with the two terms f_x x′ and f_y y′ that
 * make it up.
 */
export function chainAt(surface: SurfaceName, path: PathName, t: number) {
  const s = SURFACES[surface];
  const point = PATHS[path].at(t);
  const velocity = PATHS[path].velocity(t);
  const grad = s.grad(point[0], point[1]);
  const terms: [number, number] = [grad[0] * velocity[0], grad[1] * velocity[1]];
  return { point, velocity, grad, value: s.f(point[0], point[1]), terms, rate: terms[0] + terms[1] };
}

/** t ↦ f(γ(t)), the function along the path, for drawing its graph. */
export const alongPath = (surface: SurfaceName, path: PathName) => (t: number) => {
  const [x, y] = PATHS[path].at(t);
  return SURFACES[surface].f(x, y);
};

/* The Hessian and critical points. */

export type Critical = {
  text: string;
  python: string;
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  hessian: (x: number, y: number) => [[number, number], [number, number]];
  critical: [number, number][];
  levels: number[];
};

export const CRITICAL_FUNCTIONS = {
  Cubic: {
    text: "x³ − 3x + y³ − 3y",
    python: "lambda x, y: x ** 3 - 3 * x + y ** 3 - 3 * y",
    f: (x, y) => x ** 3 - 3 * x + y ** 3 - 3 * y,
    grad: (x, y) => [3 * x * x - 3, 3 * y * y - 3],
    hessian: (x, y) => [
      [6 * x, 0],
      [0, 6 * y],
    ],
    critical: [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ],
    levels: [-3.5, -3, -2, -1, 0, 1, 2, 3, 3.5],
  },
  Quartic: {
    text: "x⁴ + y⁴ − 4xy",
    python: "lambda x, y: x ** 4 + y ** 4 - 4 * x * y",
    f: (x, y) => x ** 4 + y ** 4 - 4 * x * y,
    grad: (x, y) => [4 * x ** 3 - 4 * y, 4 * y ** 3 - 4 * x],
    hessian: (x, y) => [
      [12 * x * x, -4],
      [-4, 12 * y * y],
    ],
    critical: [
      [-1, -1],
      [0, 0],
      [1, 1],
    ],
    levels: [-1.8, -1.4, -1, -0.5, 0, 0.5, 1, 2, 4],
  },
  Inconclusive: {
    text: "x² + y³",
    python: "lambda x, y: x ** 2 + y ** 3",
    f: (x, y) => x * x + y ** 3,
    grad: (x, y) => [2 * x, 3 * y * y],
    hessian: (_, y) => [
      [2, 0],
      [0, 6 * y],
    ],
    critical: [[0, 0]],
    levels: [-2, -1, -0.5, 0, 0.5, 1, 2],
  },
} satisfies Record<string, Critical>;
export type CriticalName = keyof typeof CRITICAL_FUNCTIONS;
export const CRITICAL_NAMES = Object.keys(CRITICAL_FUNCTIONS) as CriticalName[];

export type Kind = "minimum" | "maximum" | "saddle" | "inconclusive";

/** The eigenvalues of a symmetric 2 by 2 matrix, smaller first. */
export function eigenvalues2([[a, b], [, d]]: readonly (readonly number[])[]): [number, number] {
  const mean = (a + d) / 2;
  const r = Math.sqrt(((a - d) / 2) ** 2 + b * b);
  return [mean - r, mean + r];
}

/**
 * What the Hessian visual shows at one of a function's critical points:
 * the value, the gradient (0 there), the Hessian, its determinant, trace
 * and eigenvalues, and what the second derivative test says.
 */
export function criticalAt(name: CriticalName, k: number) {
  const c = CRITICAL_FUNCTIONS[name];
  const [x, y] = c.critical[k];
  const h = c.hessian(x, y);
  const det = h[0][0] * h[1][1] - h[0][1] * h[1][0];
  const eigen = eigenvalues2(h);
  const kind: Kind = det < 0 ? "saddle" : det === 0 ? "inconclusive" : h[0][0] > 0 ? "minimum" : "maximum";
  return {
    point: [x, y] as const,
    value: c.f(x, y),
    grad: c.grad(x, y),
    hessian: h,
    det,
    trace: h[0][0] + h[1][1],
    eigen,
    kind,
  };
}

/** The second-order Taylor polynomial at a critical point: f(a) + ½ hᵀHh, the gradient being 0. */
export function quadraticAt(name: CriticalName, k: number) {
  const { point, value, hessian: h } = criticalAt(name, k);
  return (x: number, y: number) => {
    const [p, q] = [x - point[0], y - point[1]];
    return value + 0.5 * (h[0][0] * p * p + 2 * h[0][1] * p * q + h[1][1] * q * q);
  };
}

/* The least squares bowl. */

export type Problem = { text: string; a: number[][]; b: number[]; levels: number[] };

export const LSQ_PROBLEMS = {
  "Fit a line": {
    text: "the line c + mt through (1, 1), (2, 2), (3, 2)",
    a: [
      [1, 1],
      [1, 2],
      [1, 3],
    ],
    b: [1, 2, 2],
    levels: [0.5, 1, 2, 4, 8, 16, 32],
  },
  Square: {
    text: "two equations in two unknowns",
    a: [
      [2, 1],
      [1, 3],
    ],
    b: [1, 2],
    levels: [0.5, 2, 5, 10, 20, 35, 55],
  },
  Tall: {
    text: "three equations in two unknowns",
    a: [
      [1, 0],
      [0, 1],
      [1, 1],
    ],
    b: [1, 2, 0],
    levels: [3.5, 4, 5, 7, 10, 15, 22],
  },
} satisfies Record<string, Problem>;
export type ProblemName = keyof typeof LSQ_PROBLEMS;
export const PROBLEM_NAMES = Object.keys(LSQ_PROBLEMS) as ProblemName[];

/** ‖Ax − b‖² for a problem, as a function of the two unknowns. */
export const squaredError = (name: ProblemName) => (x: number, y: number) => {
  const { a, b } = LSQ_PROBLEMS[name];
  return a.reduce((t, [p, q], i) => t + (p * x + q * y - b[i]) ** 2, 0);
};

/**
 * What the least squares visual shows at a point x: the residual Ax − b,
 * the squared error, the gradient 2Aᵀ(Ax − b), and the minimiser, the
 * solution of the normal equations AᵀAx = Aᵀb, with its error.
 */
export function leastSquaresAt(name: ProblemName, x: number, y: number) {
  const { a, b } = LSQ_PROBLEMS[name];
  const residual = a.map(([p, q], i) => p * x + q * y - b[i]);
  const grad: [number, number] = [0, 1].map((j) => 2 * a.reduce((t, row, i) => t + row[j] * residual[i], 0)) as [
    number,
    number,
  ];
  const ata = [0, 1].map((i) => [0, 1].map((j) => a.reduce((t, row) => t + row[i] * row[j], 0)));
  const atb = [0, 1].map((j) => a.reduce((t, row, i) => t + row[j] * b[i], 0));
  const det = ata[0][0] * ata[1][1] - ata[0][1] * ata[1][0];
  const best: [number, number] = [
    (ata[1][1] * atb[0] - ata[0][1] * atb[1]) / det,
    (ata[0][0] * atb[1] - ata[1][0] * atb[0]) / det,
  ];
  return {
    residual,
    error: squaredError(name)(x, y),
    grad,
    length: Math.hypot(grad[0], grad[1]),
    best,
    least: squaredError(name)(best[0], best[1]),
  };
}

/* A computational graph's forward and backward passes. */

export type Op = "input" | "add" | "mul" | "sin" | "exp" | "sigmoid" | "square" | "less1";

export type GraphNode = {
  /** How the node is written: x, v₃ = v₁ + v₂ and the like. */
  label: string;
  op: Op;
  args: number[];
  /** Column and row in the drawing. */
  at: [number, number];
  /** The node's value as Python, in the inputs' names, for the tests. */
  python: string;
};

export type CompGraph = { text: string; inputs: number[]; names: string[]; nodes: GraphNode[] };

const sigmoid = (u: number) => 1 / (1 + Math.exp(-u));

export const COMP_GRAPHS = {
  "Fan-out": {
    text: "f(x, y) = (x + y) · y at x = 2, y = 3",
    inputs: [2, 3],
    names: ["x", "y"],
    nodes: [
      { label: "v₁ = x", op: "input", args: [], at: [0, 0], python: "x" },
      { label: "v₂ = y", op: "input", args: [], at: [0, 2], python: "y" },
      { label: "v₃ = v₁ + v₂", op: "add", args: [0, 1], at: [1, 1], python: "x + y" },
      { label: "v₄ = v₃ · v₂", op: "mul", args: [2, 1], at: [2, 1], python: "(x + y) * y" },
    ],
  },
  Sine: {
    text: "f(x, y) = sin(xy) + x at x = 1, y = 2",
    inputs: [1, 2],
    names: ["x", "y"],
    nodes: [
      { label: "v₁ = x", op: "input", args: [], at: [0, 0], python: "x" },
      { label: "v₂ = y", op: "input", args: [], at: [0, 2], python: "y" },
      { label: "v₃ = v₁ · v₂", op: "mul", args: [0, 1], at: [1, 1], python: "x * y" },
      { label: "v₄ = sin v₃", op: "sin", args: [2], at: [2, 1], python: "math.sin(x * y)" },
      { label: "v₅ = v₄ + v₁", op: "add", args: [3, 0], at: [3, 0], python: "math.sin(x * y) + x" },
    ],
  },
  Neuron: {
    text: "L = (σ(wx + b) − 1)² at w = 0.5, x = 2, b = −1",
    inputs: [0.5, 2, -1],
    names: ["w", "x", "b"],
    nodes: [
      { label: "v₁ = w", op: "input", args: [], at: [0, 0], python: "w" },
      { label: "v₂ = x", op: "input", args: [], at: [0, 1], python: "x" },
      { label: "v₃ = b", op: "input", args: [], at: [0, 2], python: "b" },
      { label: "v₄ = v₁ · v₂", op: "mul", args: [0, 1], at: [1, 0], python: "w * x" },
      { label: "v₅ = v₄ + v₃", op: "add", args: [3, 2], at: [2, 1], python: "w * x + b" },
      { label: "v₆ = σ(v₅)", op: "sigmoid", args: [4], at: [3, 1], python: "1 / (1 + math.exp(-(w * x + b)))" },
      { label: "v₇ = v₆ − 1", op: "less1", args: [5], at: [4, 1], python: "1 / (1 + math.exp(-(w * x + b))) - 1" },
      {
        label: "v₈ = v₇²",
        op: "square",
        args: [6],
        at: [5, 1],
        python: "(1 / (1 + math.exp(-(w * x + b))) - 1) ** 2",
      },
    ],
  },
} satisfies Record<string, CompGraph>;
export type CompGraphName = keyof typeof COMP_GRAPHS;
export const COMP_GRAPH_NAMES = Object.keys(COMP_GRAPHS) as CompGraphName[];

function evaluate(op: Op, a: number[]): number {
  switch (op) {
    case "add":
      return a[0] + a[1];
    case "mul":
      return a[0] * a[1];
    case "sin":
      return Math.sin(a[0]);
    case "exp":
      return Math.exp(a[0]);
    case "sigmoid":
      return sigmoid(a[0]);
    case "square":
      return a[0] * a[0];
    case "less1":
      return a[0] - 1;
    default:
      return Number.NaN;
  }
}

/** ∂v/∂(argument k) for a node with the given argument values. */
function local(op: Op, a: number[], k: number): number {
  switch (op) {
    case "add":
    case "less1":
      return 1;
    case "mul":
      return a[1 - k];
    case "sin":
      return Math.cos(a[0]);
    case "exp":
      return Math.exp(a[0]);
    case "sigmoid":
      return sigmoid(a[0]) * (1 - sigmoid(a[0]));
    case "square":
      return 2 * a[0];
    default:
      return Number.NaN;
  }
}

const LOCAL_TEXT: Record<Op, (args: string[], k: number) => string> = {
  input: () => "",
  add: () => "1",
  less1: () => "1",
  mul: (args, k) => args[1 - k],
  sin: (args) => `cos ${args[0]}`,
  exp: (args) => `e^${args[0]}`,
  sigmoid: (args) => `σ(${args[0]})(1 − σ(${args[0]}))`,
  square: (args) => `2${args[0]}`,
};

export type GraphStep = {
  /** Each node's value once the forward pass has reached it. */
  values: (number | null)[];
  /** Each node's adjoint ∂L/∂v so far, once the backward pass has begun on it. */
  adjoints: (number | null)[];
  /** The nodes the step works on, and the edge it runs along, if any. */
  active: number[];
  edge: [number, number] | null;
  text: string;
};

/**
 * Every step of the forward pass, a node at a time, and then of the
 * backward pass, an edge at a time from the output back: each adds
 * v̄ₖ · ∂vₖ/∂vⱼ to the adjoint of argument j of node k.
 */
export function graphSteps(name: CompGraphName): GraphStep[] {
  const g: CompGraph = COMP_GRAPHS[name];
  const n = g.nodes.length;
  const all: number[] = [];
  let input = 0;
  for (const node of g.nodes) {
    all.push(
      node.op === "input"
        ? g.inputs[input++]
        : evaluate(
            node.op,
            node.args.map((j) => all[j]),
          ),
    );
  }
  const steps: GraphStep[] = [];
  const values: (number | null)[] = g.nodes.map((node, k) => (node.op === "input" ? all[k] : null));
  const adjoints: (number | null)[] = Array(n).fill(null);
  const v = (k: number) => `v${"₀₁₂₃₄₅₆₇₈₉"[k + 1]}`;
  const bar = (k: number) => `v̄${"₀₁₂₃₄₅₆₇₈₉"[k + 1]}`;
  const shown = (x: number) => show(x, 3);
  steps.push({
    values: [...values],
    adjoints: [...adjoints],
    active: g.nodes.flatMap((node, k) => (node.op === "input" ? [k] : [])),
    edge: null,
    text: `The inputs are set: ${g.names.map((name, k) => `${name} = ${shown(g.inputs[k])}`).join(", ")}.`,
  });
  g.nodes.forEach((node, k) => {
    if (node.op === "input") return;
    values[k] = all[k];
    steps.push({
      values: [...values],
      adjoints: [...adjoints],
      active: [k],
      edge: null,
      text: `Forward: ${node.label} = ${shown(all[k])}.`,
    });
  });
  adjoints[n - 1] = 1;
  steps.push({
    values: [...values],
    adjoints: [...adjoints],
    active: [n - 1],
    edge: null,
    text: `Backward: the output's adjoint is ${bar(n - 1)} = ∂L/∂${v(n - 1)} = 1.`,
  });
  for (let k = n - 1; k >= 0; k--) {
    const node = g.nodes[k];
    if (node.op === "input") continue;
    const a = node.args.map((j) => all[j]);
    node.args.forEach((j, slot) => {
      const d = local(node.op, a, slot);
      const before = adjoints[j];
      adjoints[j] = (before ?? 0) + (adjoints[k] as number) * d;
      steps.push({
        values: [...values],
        adjoints: [...adjoints],
        active: [k, j],
        edge: [j, k],
        text: `Backward along ${v(j)} → ${v(k)}: ∂${v(k)}/∂${v(j)} = ${LOCAL_TEXT[node.op](node.args.map(v), slot)} = ${shown(d)}, so ${bar(j)} ${before === null ? "=" : "+="} ${shown(adjoints[k] as number)} × ${shown(d)}, making it ${shown(adjoints[j] as number)}.`,
      });
    });
  }
  return steps;
}

/** The gradient the backward pass ends with: the adjoints of the inputs, in order. */
export function graphGradient(name: CompGraphName): number[] {
  const steps = graphSteps(name);
  const last = steps[steps.length - 1];
  return COMP_GRAPHS[name].nodes.flatMap((node, k) => (node.op === "input" ? [last.adjoints[k] as number] : []));
}

/* Automatic differentiation: a Jacobian built a pass at a time, a column per forward pass or a row per reverse pass. */

export type AdMode = "Forward" | "Reverse";
export const AD_MODES: AdMode[] = ["Forward", "Reverse"];

export type AdFunction = {
  text: string;
  inputs: string[];
  outputs: string[];
  point: number[];
  /** The function in Python, returning its outputs as a list, for the tests. */
  python: string;
  jacobian: (p: number[]) => number[][];
};

export const AD_FUNCTIONS = {
  "Many inputs": {
    text: "f(x, y, z) = xy + yz + z² at (1, 2, 3)",
    inputs: ["x", "y", "z"],
    outputs: ["f"],
    point: [1, 2, 3],
    python: "lambda x, y, z: [x * y + y * z + z ** 2]",
    jacobian: ([x, y, z]) => [[y, x + z, y + 2 * z]],
  },
  "Many outputs": {
    text: "γ(t) = (t, t², t³) at t = 2",
    inputs: ["t"],
    outputs: ["γ₁", "γ₂", "γ₃"],
    point: [2],
    python: "lambda t: [t, t ** 2, t ** 3]",
    jacobian: ([t]) => [[1], [2 * t], [3 * t * t]],
  },
  Square: {
    text: "F(x, y) = (xy, x + y²) at (3, 1)",
    inputs: ["x", "y"],
    outputs: ["F₁", "F₂"],
    point: [3, 1],
    python: "lambda x, y: [x * y, x + y ** 2]",
    jacobian: ([x, y]) => [
      [y, x],
      [1, 2 * y],
    ],
  },
} satisfies Record<string, AdFunction>;
export type AdName = keyof typeof AD_FUNCTIONS;
export const AD_NAMES = Object.keys(AD_FUNCTIONS) as AdName[];

export type AdPass = {
  /** Which entries of the Jacobian are known after this pass. */
  known: boolean[][];
  /** The seed of this pass, over the inputs (forward) or the outputs (reverse), and what it gave. */
  seed: number[] | null;
  result: number[] | null;
  text: string;
};

const unit = (n: number, k: number) => Array.from({ length: n }, (_, j) => (j === k ? 1 : 0));

/**
 * The passes that build the Jacobian of one of AD_FUNCTIONS: forward mode
 * seeds the input tangents with each unit vector in turn, and each pass
 * gives Ju, a column; reverse mode seeds the output adjoints, and each
 * pass gives wᵀJ, a row. The first step is before any pass.
 */
export function adPasses(name: AdName, mode: AdMode): AdPass[] {
  const f: AdFunction = AD_FUNCTIONS[name];
  const j = f.jacobian(f.point);
  const [m, n] = [f.outputs.length, f.inputs.length];
  const count = mode === "Forward" ? n : m;
  const passes: AdPass[] = [
    {
      known: j.map((r) => r.map(() => false)),
      seed: null,
      result: null,
      text: `Nothing worked out yet. The Jacobian is ${m} by ${n}: forward mode needs a pass for each of the ${n} input${n === 1 ? "" : "s"}, reverse mode a pass for each of the ${m} output${m === 1 ? "" : "s"}.`,
    },
  ];
  for (let k = 0; k < count; k++) {
    const known = j.map((r, row) => r.map((_, column) => (mode === "Forward" ? column <= k : row <= k)));
    const finished = k === count - 1 ? ` The Jacobian is complete after ${count} pass${count === 1 ? "" : "es"}.` : "";
    if (mode === "Forward") {
      const seed = unit(n, k);
      const result = j.map((r) => r[k]);
      passes.push({
        known,
        seed,
        result,
        text: `Forward pass ${k + 1} seeds the tangent of ${f.inputs[k]} with 1 and the others with 0, u = ${showVec(seed, 3)}, and carries a tangent beside every value. The outputs' tangents are Ju = ${showVec(result, 3)}, column ${k + 1}.${finished}`,
      });
    } else {
      const seed = unit(m, k);
      const result = j[k];
      passes.push({
        known,
        seed,
        result,
        text: `Reverse pass ${k + 1} runs forward to store the values, seeds the adjoint of ${f.outputs[k]} with 1 and the others with 0, w = ${showVec(seed, 3)}, and runs backward. The inputs' adjoints are wᵀJ = ${showVec(result, 3)}, row ${k + 1}.${finished}`,
      });
    }
  }
  return passes;
}

/* Gradient descent on a quadratic valley f(x) = ½ xᵀHx, whose Hessian's eigenvalues set the pace. */

type Valley = { text: string; h: [[number, number], [number, number]] };

export const VALLEYS = {
  Round: {
    text: "f(x, y) = 5x² + 5y², whose Hessian is 10I",
    h: [
      [10, 0],
      [0, 10],
    ],
  },
  Narrow: {
    text: "f(x, y) = ½x² + 5y²",
    h: [
      [1, 0],
      [0, 10],
    ],
  },
  Tilted: {
    text: "f(x, y) = 2.75x² + 4.5xy + 2.75y², the narrow valley turned through 45°",
    h: [
      [5.5, 4.5],
      [4.5, 5.5],
    ],
  },
  "Very narrow": {
    text: "f(x, y) = 0.2x² + 5y²",
    h: [
      [0.4, 0],
      [0, 10],
    ],
  },
} satisfies Record<string, Valley>;
export type ValleyName = keyof typeof VALLEYS;
export const VALLEY_NAMES = Object.keys(VALLEYS) as ValleyName[];
/** Where every run starts, off both eigenvectors of every valley. */
export const DESCENT_START: [number, number] = [-2.5, 1.5];
export const DESCENT_STEPS = 40;
export const VALLEY_LEVELS = [0.25, 1, 2.5, 5, 10, 20, 40];

/** ½ xᵀHx for a valley. */
export const valley = (name: ValleyName) => (x: number, y: number) => {
  const [[a, b], [, d]] = VALLEYS[name].h;
  return (a * x * x + 2 * b * x * y + d * y * y) / 2;
};

/** The first `steps` steps of gradient descent x ← x − ηHx from DESCENT_START, every point kept. */
export function descentPath(name: ValleyName, eta: number, steps: number): [number, number][] {
  const [[a, b], [c, d]] = VALLEYS[name].h;
  const path: [number, number][] = [DESCENT_START];
  for (let k = 0; k < steps; k++) {
    const [x, y] = path[path.length - 1];
    path.push([x - eta * (a * x + b * y), y - eta * (c * x + d * y)]);
  }
  return path;
}

/**
 * What the descent visual shows after `steps` steps at rate η: the path,
 * the point and its value, the Hessian's eigenvalues and condition number,
 * the factor 1 − ηλ each eigen-direction's error is multiplied by at every
 * step, the largest rate that converges, 2/λmax, and the best fixed rate,
 * 2/(λmin + λmax).
 */
export function descentAt(name: ValleyName, eta: number, steps: number) {
  const path = descentPath(name, eta, steps);
  const point = path[path.length - 1];
  const [low, high] = eigenvalues2(VALLEYS[name].h);
  const factors: [number, number] = [1 - eta * low, 1 - eta * high];
  const rate = Math.max(Math.abs(factors[0]), Math.abs(factors[1]));
  return {
    path,
    point,
    value: valley(name)(point[0], point[1]),
    eigen: [low, high] as [number, number],
    kappa: high / low,
    factors,
    rate,
    limit: 2 / high,
    best: 2 / (low + high),
    verdict: (rate > 1 + 1e-12
      ? "diverges"
      : rate > 1 - 1e-12
        ? "bounces"
        : factors[1] < -1e-12
          ? "zigzags"
          : "creeps") as "diverges" | "bounces" | "zigzags" | "creeps",
  };
}

/* Lagrange multipliers: a function's gradient against the constraint's, round the unit circle. */

type ConstrainedProblem = {
  text: string;
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  python: string;
  /** The angles, in degrees, of the constrained critical points, with what each is. */
  critical: { degrees: number; kind: "maximum" | "minimum" }[];
  levels: number[];
};

const R3 = Math.sqrt(3);
const deg = (radians: number) => (radians * 180) / Math.PI;

export const CONSTRAINED = {
  Line: {
    text: "f(x, y) = 3x + 4y",
    f: (x, y) => 3 * x + 4 * y,
    grad: () => [3, 4],
    python: "lambda x, y: 3 * x + 4 * y",
    critical: [
      { degrees: deg(Math.atan2(4, 3)), kind: "maximum" },
      { degrees: deg(Math.atan2(4, 3)) + 180, kind: "minimum" },
    ],
    levels: [-8, -5, -2.5, 0, 2.5, 5, 8],
  },
  Product: {
    text: "f(x, y) = xy",
    f: (x, y) => x * y,
    grad: (x, y) => [y, x],
    python: "lambda x, y: x * y",
    critical: [
      { degrees: 45, kind: "maximum" },
      { degrees: 135, kind: "minimum" },
      { degrees: 225, kind: "maximum" },
      { degrees: 315, kind: "minimum" },
    ],
    levels: [-2, -1, -0.5, 0.5, 1, 2],
  },
  Variance: {
    text: "f(u) = uᵀΣu = 5x² + 2√3xy + 3y², the variance along u for Σ with rows (5, √3) and (√3, 3)",
    f: (x, y) => 5 * x * x + 2 * R3 * x * y + 3 * y * y,
    grad: (x, y) => [10 * x + 2 * R3 * y, 2 * R3 * x + 6 * y],
    python: "lambda x, y: 5 * x * x + 2 * math.sqrt(3) * x * y + 3 * y * y",
    critical: [
      { degrees: 30, kind: "maximum" },
      { degrees: 120, kind: "minimum" },
      { degrees: 210, kind: "maximum" },
      { degrees: 300, kind: "minimum" },
    ],
    levels: [1, 2, 4, 6, 9, 13],
  },
} satisfies Record<string, ConstrainedProblem>;
export type ConstrainedName = keyof typeof CONSTRAINED;
export const CONSTRAINED_NAMES = Object.keys(CONSTRAINED) as ConstrainedName[];

/** The angles the constrained visual's slider stops at: every 15°, and each critical point. */
export function constrainedAngles(name: ConstrainedName): number[] {
  const all = [...ANGLES, ...CONSTRAINED[name].critical.map((c) => c.degrees)];
  return [...new Set(all.map((a) => Number(a.toFixed(9))))].sort((a, b) => a - b);
}

/**
 * What the constrained visual shows at the point of the unit circle at an
 * angle in degrees: f, its gradient, the constraint's gradient (2x, 2y),
 * the rate of change of f along the circle, ∇f · (−sin θ, cos θ), the
 * multiplier ∇f · ∇g / ‖∇g‖², which is λ when the two are parallel, and
 * whether the point is a constrained maximum or minimum.
 */
export function constrainedAt(name: ConstrainedName, degrees: number) {
  const problem: ConstrainedProblem = CONSTRAINED[name];
  const t = (degrees * Math.PI) / 180;
  const point: [number, number] = [Math.cos(t), Math.sin(t)];
  const gradF = problem.grad(...point);
  const gradG: [number, number] = [2 * point[0], 2 * point[1]];
  const tangent: [number, number] = [-point[1], point[0]];
  const rate = gradF[0] * tangent[0] + gradF[1] * tangent[1];
  const lambda = (gradF[0] * gradG[0] + gradF[1] * gradG[1]) / (gradG[0] ** 2 + gradG[1] ** 2);
  const critical = problem.critical.find((c) => Math.abs(c.degrees - degrees) < 1e-6);
  return { point, value: problem.f(...point), gradF, gradG, tangent, rate, lambda, kind: critical?.kind ?? null };
}

/* Polar coordinates: a disc cut into cells of area r Δr Δθ, and e^(−r²) added up over them. */

export const POLAR_RINGS = [2, 4, 8, 16];
export const POLAR_SECTORS = [4, 8, 16, 32];
export const POLAR_RADII = [1, 2, 3];

export type PolarCell = { inner: number; outer: number; start: number; end: number; middle: number; weight: number };

/**
 * A disc of the given radius cut into rings × sectors polar cells, each
 * with its radii, angles, middle radius and the height e^(−r²) there; the
 * area of the outermost cell of the first sector, exactly and as
 * r Δr Δθ; the sum of e^(−r²) r Δr Δθ over the cells, at each cell's
 * middle radius; and the exact integral of e^(−(x² + y²)) over the disc,
 * π(1 − e^(−R²)), which tends to π.
 */
export function polarCells(radius: number, rings: number, sectors: number) {
  const dr = radius / rings;
  const dt = (2 * Math.PI) / sectors;
  const cells: PolarCell[] = [];
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sectors; j++) {
      const middle = (i + 0.5) * dr;
      cells.push({
        inner: i * dr,
        outer: (i + 1) * dr,
        start: j * dt,
        end: (j + 1) * dt,
        middle,
        weight: Math.exp(-middle * middle),
      });
    }
  }
  let sum = 0;
  for (let i = 0; i < rings; i++) {
    const middle = (i + 0.5) * dr;
    sum += sectors * Math.exp(-middle * middle) * middle * dr * dt;
  }
  const outer = cells[(rings - 1) * sectors];
  return {
    cells,
    dr,
    dt,
    cellArea: ((outer.outer ** 2 - outer.inner ** 2) / 2) * dt,
    rule: outer.middle * dr * dt,
    flat: dr * dt,
    sum,
    exact: Math.PI * (1 - Math.exp(-radius * radius)),
  };
}
