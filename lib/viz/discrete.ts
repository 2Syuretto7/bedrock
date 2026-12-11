/**
 * Discrete mathematics, worked out for the visuals of Discrete maths and proof: the
 * regions of three sets, arrows between two sets, induction's steps,
 * Euclid's algorithm run backwards, and a small graph. tests/unit/viz-discrete.test.ts
 * checks each one against Python's own sets, math.gcd and pow. Pure, and
 * safe to send to the browser.
 */

// ---------------------------------------------------------------------------
// The regions of three sets

/** Whether a point is in A, in B and in C: one of the eight regions of a Venn diagram. */
export type Region = { a: boolean; b: boolean; c: boolean };

/** The eight regions, from inside all three to outside all three. */
export const REGIONS: readonly Region[] = [true, false].flatMap((a) =>
  [true, false].flatMap((b) => [true, false].map((c) => ({ a, b, c }))),
);

/** A region in words: "A and B, not C". */
export function regionWords(r: Region): string {
  const inside = (["A", "B", "C"] as const).filter((_, i) => [r.a, r.b, r.c][i]);
  const outside = (["A", "B", "C"] as const).filter((_, i) => ![r.a, r.b, r.c][i]);
  if (inside.length === 0) return "none of A, B, C";
  return outside.length === 0 ? "A, B and C" : `${inside.join(" and ")}, not ${outside.join(" or ")}`;
}

/** A set built from A, B and C, as written, as Python writes it, and as a test on a region. */
export type SetExpression = { text: string; python: string; holds: (r: Region) => boolean };

export const VENN_EXPRESSIONS: readonly SetExpression[] = [
  { text: "A ∪ B", python: "A | B", holds: (r) => r.a || r.b },
  { text: "A ∩ B", python: "A & B", holds: (r) => r.a && r.b },
  { text: "A − B", python: "A - B", holds: (r) => r.a && !r.b },
  { text: "U − (A ∪ B)", python: "U - (A | B)", holds: (r) => !(r.a || r.b) },
  { text: "(U − A) ∩ (U − B)", python: "(U - A) & (U - B)", holds: (r) => !r.a && !r.b },
  { text: "(U − A) ∪ (U − B)", python: "(U - A) | (U - B)", holds: (r) => !r.a || !r.b },
  { text: "A ∩ (B ∪ C)", python: "A & (B | C)", holds: (r) => r.a && (r.b || r.c) },
  { text: "(A ∩ B) ∪ (A ∩ C)", python: "(A & B) | (A & C)", holds: (r) => (r.a && r.b) || (r.a && r.c) },
  { text: "A − (B ∩ C)", python: "A - (B & C)", holds: (r) => r.a && !(r.b && r.c) },
  { text: "A − (B ∪ C)", python: "A - (B | C)", holds: (r) => r.a && !(r.b || r.c) },
  { text: "(A − B) ∩ (A − C)", python: "(A - B) & (A - C)", holds: (r) => r.a && !r.b && !r.c },
  { text: "(A − B) ∪ (A − C)", python: "(A - B) | (A - C)", holds: (r) => r.a && (!r.b || !r.c) },
];

export const vennExpression = (text: string): SetExpression => {
  const e = VENN_EXPRESSIONS.find((x) => x.text === text);
  if (!e) throw new Error(`No set ${text}`);
  return e;
};

/**
 * The universe the elements come from, and A, B and C within it: the even
 * numbers, the multiples of 3, and the numbers up to 8. Every one of the
 * eight regions holds at least one number, so two sets with the same
 * numbers have the same regions.
 */
export const VENN_U: readonly number[] = Array.from({ length: 20 }, (_, i) => i + 1);
export const VENN_SETS = {
  A: { words: "the even numbers", has: (x: number) => x % 2 === 0, python: "{x for x in U if x % 2 == 0}" },
  B: { words: "the multiples of 3", has: (x: number) => x % 3 === 0, python: "{x for x in U if x % 3 == 0}" },
  C: { words: "the numbers up to 8", has: (x: number) => x <= 8, python: "{x for x in U if x <= 8}" },
} as const;

export const regionOf = (x: number): Region => ({
  a: VENN_SETS.A.has(x),
  b: VENN_SETS.B.has(x),
  c: VENN_SETS.C.has(x),
});

/** The numbers of the universe in a set, in order. */
export const elementsOf = (e: SetExpression) => VENN_U.filter((x) => e.holds(regionOf(x)));

/** The numbers of the universe in a region, in order. */
export const regionElements = (r: Region) =>
  VENN_U.filter((x) => {
    const at = regionOf(x);
    return at.a === r.a && at.b === r.b && at.c === r.c;
  });

// ---------------------------------------------------------------------------
// Arrows from one set to another

/** The domain of the arrow visual, and the letters its codomain is taken from. */
export const ARROW_DOMAIN = [1, 2, 3, 4] as const;
export const ARROW_LETTERS = ["a", "b", "c", "d", "e"] as const;

/** A function from the domain, as the codomain letter each element goes to. */
export type Arrows = readonly string[];

export type ArrowReport = {
  image: string[];
  injective: boolean;
  surjective: boolean;
  /** Two elements of the domain with one image, when it is not injective. */
  clash: [number, number] | null;
  /** The codomain's letters that nothing goes to. */
  missed: string[];
  /** For a bijection, each letter and the element it came from. */
  inverse: [string, number][] | null;
};

/** What a function from {1, 2, 3, 4} to the first `size` letters is. */
export function arrowReport(arrows: Arrows, size: number): ArrowReport {
  const codomain = ARROW_LETTERS.slice(0, size);
  const image = codomain.filter((b) => arrows.includes(b));
  let clash: [number, number] | null = null;
  for (let i = 0; i < arrows.length && !clash; i++)
    for (let j = i + 1; j < arrows.length && !clash; j++)
      if (arrows[i] === arrows[j]) clash = [ARROW_DOMAIN[i], ARROW_DOMAIN[j]];
  const missed = codomain.filter((b) => !arrows.includes(b));
  const injective = clash === null;
  const surjective = missed.length === 0;
  const inverse =
    injective && surjective ? codomain.map((b): [string, number] => [b, ARROW_DOMAIN[arrows.indexOf(b)]]) : null;
  return { image, injective, surjective, clash, missed, inverse };
}

/** Every function from the domain to the first `size` letters, in the order itertools.product lists them. */
export function allArrows(size: number): string[][] {
  const codomain = ARROW_LETTERS.slice(0, size);
  let out: string[][] = [[]];
  for (let i = 0; i < ARROW_DOMAIN.length; i++) out = out.flatMap((prefix) => codomain.map((b) => [...prefix, b]));
  return out;
}

// ---------------------------------------------------------------------------
// Induction's chain

/** The values of n the induction visual shows. */
export const INDUCTION_TOP = 12;

/**
 * Claims about n, each with a test for one n, the same test as Python
 * writes it, and the algebra of its inductive step in words.
 */
export const CLAIMS = {
  "1 + 2 + ⋯ + n = n(n + 1)/2": {
    holds: (n: number) => (n * (n + 1)) / 2 === Array.from({ length: n }, (_, i) => i + 1).reduce((s, x) => s + x, 0),
    python: "sum(range(n + 1)) == n * (n + 1) // 2",
    step: "If the first n add to n(n + 1)/2, adding n + 1 gives n(n + 1)/2 + (n + 1) = (n + 1)(n + 2)/2, the claim for n + 1. The step holds for every n.",
  },
  "6 divides n³ − n": {
    holds: (n: number) => (n ** 3 - n) % 6 === 0,
    python: "(n ** 3 - n) % 6 == 0",
    step: "(n + 1)³ − (n + 1) = (n³ − n) + 3n(n + 1). The first part is a multiple of 6 by the hypothesis, and n(n + 1) is even, so 3n(n + 1) is too. The step holds for every n.",
  },
  "2ⁿ > n²": {
    holds: (n: number) => 2 ** n > n * n,
    python: "2 ** n > n ** 2",
    step: "If 2ⁿ > n², then 2ⁿ⁺¹ > 2n² = n² + n², and n² ≥ 2n + 1 once n ≥ 3, so 2ⁿ⁺¹ > (n + 1)². The step holds from n = 3, but the claim itself first holds for good at n = 5.",
  },
  "n² − n + 11 is prime": {
    holds: (n: number) => isPrime(n * n - n + 11),
    python: "is_prime(n * n - n + 11)",
    step: "There is no step: nothing about n² − n + 11 being prime makes (n + 1)² − (n + 1) + 11 prime. Eleven cases in a row prove nothing.",
  },
  "n = n + 1": {
    holds: (n: number) => n === n + 1,
    python: "n == n + 1",
    step: "If n = n + 1, adding 1 to both sides gives n + 1 = n + 2: the step holds for every n. But there is no n where the claim is true to start from.",
  },
} as const;

export type ClaimName = keyof typeof CLAIMS;

/** The claim at each n from 0 to the top, and whether each step from n to n + 1 holds there. */
export function inductionRows(claim: ClaimName) {
  const holds = CLAIMS[claim].holds;
  return Array.from({ length: INDUCTION_TOP + 1 }, (_, n) => ({
    n,
    holds: holds(n),
    // The step n to n + 1 fails only when P(n) is true and P(n + 1) false.
    step: !(holds(n) && !holds(n + 1)),
  }));
}

/** What induction from a base proves within the window: where it fails, or that the chain reaches the top. */
export function inductionVerdict(claim: ClaimName, base: number) {
  const rows = inductionRows(claim);
  if (!rows[base].holds) return { kind: "base" as const, at: base };
  const broken = rows.slice(base, INDUCTION_TOP).find((r) => !r.step);
  return broken ? { kind: "step" as const, at: broken.n } : { kind: "chain" as const, at: base };
}

// ---------------------------------------------------------------------------
// Euclid's algorithm, extended

/** The largest number either slider reaches. */
export const EUCLID_TOP = 150;

/** A row of the extended algorithm: a remainder r, the quotient that made it, and r = s·a + t·b. */
export type EuclidRow = { r: number; q: number | null; s: number; t: number };

/**
 * The extended Euclidean algorithm on a and b. It starts from a = 1·a + 0·b
 * and b = 0·a + 1·b, and each next row is the row two above less q times
 * the row above, q being how many times the remainder above goes into the
 * one two above, until a remainder is 0. Every row keeps r = s·a + t·b, so
 * the last remainder before 0, gcd(a, b), comes with its s and t.
 */
export function extendedEuclid(a: number, b: number): { rows: EuclidRow[]; gcd: number; s: number; t: number } {
  const rows: EuclidRow[] = [
    { r: a, q: null, s: 1, t: 0 },
    { r: b, q: null, s: 0, t: 1 },
  ];
  while (rows[rows.length - 1].r !== 0) {
    const [p, c] = rows.slice(-2);
    const q = Math.floor(p.r / c.r);
    rows.push({ r: p.r - q * c.r, q, s: p.s - q * c.s, t: p.t - q * c.t });
  }
  const last = rows[rows.length - 2];
  return { rows, gcd: last.r, s: last.s, t: last.t };
}

/** The inverse of a modulo n, from 0 to n − 1, as pow(a, -1, n) gives it, or null when gcd(a, n) is not 1. */
export function inverseMod(a: number, n: number): number | null {
  const { gcd, s } = extendedEuclid(((a % n) + n) % n, n);
  if (gcd !== 1) return null;
  return ((s % n) + n) % n;
}

// ---------------------------------------------------------------------------
// A small graph

/** The visual's graph has six vertices, 0 to 5. */
export const GRAPH_SIZE = 6;

/** An edge between two different vertices, the smaller first. */
export type Edge = readonly [number, number];

/** Every edge the six vertices can have: C(6, 2) = 15 of them. */
export const ALL_EDGES: readonly Edge[] = Array.from({ length: GRAPH_SIZE }, (_, i) =>
  Array.from({ length: GRAPH_SIZE - 1 - i }, (_, k) => [i, i + 1 + k] as const),
).flat();

export const edgeName = ([u, v]: Edge) => `${u}–${v}`;

export type GraphReport = {
  degrees: number[];
  edges: number;
  /** The connected components, each a sorted list of vertices, in order of their smallest vertex. */
  components: number[][];
  /** Whether some edges form a cycle: a graph without one has n − c edges for c components. */
  cycle: boolean;
  tree: boolean;
};

/** Degrees, components, and whether the graph is a tree, by joining the parts each edge connects. */
export function graphReport(edges: readonly Edge[], n = GRAPH_SIZE): GraphReport {
  const degrees = Array.from({ length: n }, () => 0);
  const part = Array.from({ length: n }, (_, v) => v);
  const find = (v: number): number => (part[v] === v ? v : (part[v] = find(part[v])));
  for (const [u, v] of edges) {
    degrees[u] += 1;
    degrees[v] += 1;
    part[find(u)] = find(v);
  }
  const groups = new Map<number, number[]>();
  for (let v = 0; v < n; v++) groups.set(find(v), [...(groups.get(find(v)) ?? []), v]);
  const components = [...groups.values()].sort((a, b) => a[0] - b[0]);
  const cycle = edges.length > n - components.length;
  return { degrees, edges: edges.length, components, cycle, tree: components.length === 1 && !cycle };
}

/** The primes the visual on Euclid's proof offers, the first six. */
export const EUCLID_PRIMES = [2, 3, 5, 7, 11, 13] as const;

/** The prime factors of n ≥ 2, smallest first and repeated as often as they divide it: 30031 is [59, 509]. */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  let rest = n;
  for (let d = 2; d * d <= rest; d++) {
    while (rest % d === 0) {
      out.push(d);
      rest /= d;
    }
  }
  if (rest > 1) out.push(rest);
  return out;
}

/**
 * Euclid's number for a list of primes, their product plus 1, with its prime
 * factors and what each listed prime leaves over when it divides it, which
 * is always 1.
 */
export function euclidNumber(primes: readonly number[]) {
  const product = primes.reduce((a, p) => a * p, 1);
  const n = product + 1;
  return { product, n, factors: primeFactors(n), remainders: primes.map((p) => n % p) };
}

/**
 * Whether the edges can be drawn in one stroke, each edge once: a circuit,
 * ending where it starts, when every degree is even; a path between the two
 * odd vertices when there are exactly two; and neither otherwise, or when
 * the edges lie in more than one component. Vertices with no edges do not
 * matter.
 */
export type EulerReport = { odd: number[]; kind: "circuit" | "path" | "none"; reason: "odd" | "split" | null };

export function eulerReport(edges: readonly Edge[], n = GRAPH_SIZE): EulerReport {
  const { degrees, components } = graphReport(edges, n);
  const odd = degrees.flatMap((d, v) => (d % 2 === 1 ? [v] : []));
  const used = components.filter((c) => c.some((v) => degrees[v] > 0));
  if (used.length > 1) return { odd, kind: "none", reason: "split" };
  if (odd.length === 0) return { odd, kind: edges.length === 0 ? "none" : "circuit", reason: null };
  if (odd.length === 2) return { odd, kind: "path", reason: null };
  return { odd, kind: "none", reason: "odd" };
}

/**
 * A tree hung from a root: each vertex's parent, the vertices at each
 * depth, the height and the leaves (vertices with no children). Null when
 * the edges are not a tree on all n vertices.
 */
export type RootedReport = { parent: (number | null)[]; levels: number[][]; height: number; leaves: number[] };

export function rootedReport(edges: readonly Edge[], root: number, n = GRAPH_SIZE): RootedReport | null {
  if (!graphReport(edges, n).tree) return null;
  const neighbours = Array.from({ length: n }, () => [] as number[]);
  for (const [u, v] of edges) {
    neighbours[u].push(v);
    neighbours[v].push(u);
  }
  const parent: (number | null)[] = Array.from({ length: n }, () => null);
  const depth = Array.from({ length: n }, () => -1);
  depth[root] = 0;
  const queue = [root];
  while (queue.length > 0) {
    const v = queue.shift() as number;
    for (const w of neighbours[v].sort((a, b) => a - b))
      if (depth[w] === -1) {
        depth[w] = depth[v] + 1;
        parent[w] = v;
        queue.push(w);
      }
  }
  const height = Math.max(...depth);
  const levels = Array.from({ length: height + 1 }, (_, d) => depth.flatMap((x, v) => (x === d ? [v] : [])));
  const leaves = depth.flatMap((_, v) => (parent.some((p) => p === v) ? [] : [v]));
  return { parent, levels, height, leaves };
}

/** Trees on the visual's six vertices, to hang from any root. */
export const TREES: readonly { name: string; edges: readonly Edge[] }[] = [
  {
    name: "Path",
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
  },
  {
    name: "Star",
    edges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
    ],
  },
  {
    name: "Branching",
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
    ],
  },
  {
    name: "Spider",
    edges: [
      [0, 1],
      [1, 2],
      [0, 3],
      [3, 4],
      [0, 5],
    ],
  },
  {
    name: "Caterpillar",
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [2, 5],
    ],
  },
];

/** The most nodes a rooted tree of this height holds when no node has more than k children: 1 + k + … + kʰ. */
export const capacity = (k: number, height: number) =>
  Array.from({ length: height + 1 }, (_, d) => k ** d).reduce((t, x) => t + x, 0);

// ---------------------------------------------------------------------------
// Relations on a small set

/** The relations visual works on {1, 2, 3, 4}. */
export const RELATION_SIZE = 4;

/** An ordered pair (a, b): a is related to b. */
export type Pair = readonly [number, number];

export const pairName = ([a, b]: Pair) => `(${a}, ${b})`;

export type RelationReport = {
  /** An element a with (a, a) missing, or null when the relation is reflexive. */
  notReflexive: number | null;
  /** A pair (a, b) in the relation whose reverse is not, or null when it is symmetric. */
  notSymmetric: Pair | null;
  /** A pair (a, b), a ≠ b, in the relation with its reverse also in it, or null when it is antisymmetric. */
  notAntisymmetric: Pair | null;
  /** Pairs (a, b) and (b, c) in the relation with (a, c) not in it, or null when it is transitive. */
  notTransitive: readonly [Pair, Pair] | null;
  /** The classes, each sorted, in order of their least element, when it is an equivalence relation. */
  classes: number[][] | null;
  /** The covering pairs, a below b with nothing between, when it is a partial order: the Hasse diagram's edges. */
  covers: Pair[] | null;
};

/** Which of the properties a relation on {1, …, n} has, with the evidence when it lacks one. */
export function relationReport(pairs: readonly Pair[], n = RELATION_SIZE): RelationReport {
  const elements = Array.from({ length: n }, (_, i) => i + 1);
  const has = (a: number, b: number) => pairs.some(([x, y]) => x === a && y === b);
  const sorted = [...pairs].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const notReflexive = elements.find((a) => !has(a, a)) ?? null;
  const notSymmetric = sorted.find(([a, b]) => !has(b, a)) ?? null;
  const notAntisymmetric = sorted.find(([a, b]) => a !== b && has(b, a)) ?? null;
  let notTransitive: readonly [Pair, Pair] | null = null;
  for (const [a, b] of sorted) {
    for (const c of elements) {
      if (has(b, c) && !has(a, c)) {
        notTransitive = [
          [a, b],
          [b, c],
        ];
        break;
      }
    }
    if (notTransitive) break;
  }
  const equivalence = notReflexive === null && notSymmetric === null && notTransitive === null;
  const order = notReflexive === null && notAntisymmetric === null && notTransitive === null;
  const classes = equivalence
    ? elements.filter((a) => elements.find((b) => has(a, b)) === a).map((a) => elements.filter((b) => has(a, b)))
    : null;
  const covers = order
    ? sorted.filter(([a, b]) => a !== b && !elements.some((c) => c !== a && c !== b && has(a, c) && has(c, b)))
    : null;
  return {
    notReflexive,
    notSymmetric,
    notAntisymmetric,
    notTransitive,
    classes,
    covers: covers ? covers.map(([a, b]) => [a, b] as const) : null,
  };
}

/** Relations to start from, each a rule on {1, …, 4}. */
export const RELATION_PRESETS = {
  Equality: (a: number, b: number) => a === b,
  "Same parity": (a: number, b: number) => (a - b) % 2 === 0,
  "Less or equal": (a: number, b: number) => a <= b,
  Divides: (a: number, b: number) => b % a === 0,
  "Differ by at most 1": (a: number, b: number) => Math.abs(a - b) <= 1,
} as const;

export type RelationPreset = keyof typeof RELATION_PRESETS;

/** The pairs of {1, …, n} that a preset's rule relates. */
export function presetPairs(name: RelationPreset, n = RELATION_SIZE): Pair[] {
  const elements = Array.from({ length: n }, (_, i) => i + 1);
  return elements.flatMap((a) => elements.filter((b) => RELATION_PRESETS[name](a, b)).map((b) => [a, b] as const));
}

// ---------------------------------------------------------------------------
// Sizes of infinite sets

/** The diagonal visual shows this many sequences, each to this many places. */
export const DIAGONAL_ROWS = 6;

/** Cantor's sequence: the i-th digit of the i-th row, flipped, so it differs from every row. */
export function flipDiagonal(rows: readonly (readonly number[])[]): number[] {
  return rows.map((row, i) => 1 - row[i]);
}

/** The listing of ℕ × ℕ by diagonals: (i, j) is at place (i + j)(i + j + 1)/2 + j, counting from 0. */
export function cantorPair(i: number, j: number): number {
  return ((i + j) * (i + j + 1)) / 2 + j;
}

/** The pair at a place in the listing by diagonals. */
export function cantorUnpair(k: number): [number, number] {
  let s = 0;
  while (((s + 1) * (s + 2)) / 2 <= k) s += 1;
  const j = k - (s * (s + 1)) / 2;
  return [s - j, j];
}

// ---------------------------------------------------------------------------
// Recurrences

/** The recurrences aₙ = r·aₙ₋₁ + s·aₙ₋₂ the recurrence visual offers, each with what it shows. */
export const RECURRENCES = [
  { name: "Fibonacci", r: 1, s: 1 },
  { name: "Roots 1 and 2", r: 3, s: -2 },
  { name: "Roots 2 and 3", r: 5, s: -6 },
  { name: "Roots 2 and −1", r: 1, s: 2 },
  { name: "Root 2 twice", r: 4, s: -4 },
  { name: "Complex roots", r: 1, s: -1 },
] as const;

export type RecurrenceName = (typeof RECURRENCES)[number]["name"];

/** The first terms of aₙ = r·aₙ₋₁ + s·aₙ₋₂ from a₀ and a₁. */
export function recurrenceTerms(r: number, s: number, a0: number, a1: number, count = 10): number[] {
  const terms = [a0, a1];
  while (terms.length < count) terms.push(r * terms.at(-1)! + s * terms.at(-2)!);
  return terms.slice(0, count);
}

/**
 * The closed form of aₙ = r·aₙ₋₁ + s·aₙ₋₂ from a₀ and a₁, by the roots of
 * the characteristic equation x² = rx + s: A·αⁿ + B·βⁿ for two real roots,
 * (A + Bn)·αⁿ for one repeated, and none for complex roots.
 */
export type ClosedForm =
  | { kind: "distinct"; alpha: number; beta: number; A: number; B: number }
  | { kind: "repeated"; alpha: number; A: number; B: number }
  | { kind: "complex" };

export function closedForm(r: number, s: number, a0: number, a1: number): ClosedForm {
  const disc = r * r + 4 * s;
  if (disc < 0) return { kind: "complex" };
  if (disc === 0) {
    const alpha = r / 2;
    // a₀ = A and a₁ = (A + B)·α.
    return { kind: "repeated", alpha, A: a0, B: a1 / alpha - a0 };
  }
  const alpha = (r + Math.sqrt(disc)) / 2;
  const beta = (r - Math.sqrt(disc)) / 2;
  // a₀ = A + B and a₁ = A·α + B·β.
  return { kind: "distinct", alpha, beta, A: (a1 - beta * a0) / (alpha - beta), B: (alpha * a0 - a1) / (alpha - beta) };
}

/** The closed form's value at n. */
export function closedFormAt(form: ClosedForm, n: number): number | null {
  if (form.kind === "complex") return null;
  if (form.kind === "repeated") return (form.A + form.B * n) * form.alpha ** n;
  return form.A * form.alpha ** n + form.B * form.beta ** n;
}

/** A number as a whole number or a simple fraction when it is one, and otherwise to three decimal places. */
export function exactish(x: number): string {
  const sign = x < 0 ? "−" : "";
  const v = Math.abs(x);
  if (Math.abs(v - Math.round(v)) < 1e-9) return `${sign}${Math.round(v)}`;
  for (let q = 2; q <= 12; q++) {
    const p = v * q;
    if (Math.abs(p - Math.round(p)) < 1e-9) return `${sign}${Math.round(p)}/${q}`;
  }
  return `${sign}${v.toFixed(3)}`;
}

// ---------------------------------------------------------------------------
// Congruences

/** The remainders a·x mod n for x = 0, 1, …, n − 1: the row of a in the multiplication table modulo n. */
export function timesRow(a: number, n: number): number[] {
  return Array.from({ length: n }, (_, x) => (a * x) % n);
}

/** The remainders a¹, a², …, a^count modulo n, reduced at every step. */
export function powersMod(a: number, n: number, count: number): number[] {
  const powers: number[] = [];
  let value = 1 % n;
  for (let k = 1; k <= count; k++) {
    value = (value * a) % n;
    powers.push(value);
  }
  return powers;
}

/** Whether n is prime, by trial division. */
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
