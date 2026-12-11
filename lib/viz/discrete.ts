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

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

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
