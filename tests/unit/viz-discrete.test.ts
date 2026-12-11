import { describe, expect, it } from "vitest";
import {
  ALL_EDGES,
  EUCLID_PRIMES,
  euclidNumber,
  graphReport,
  extendedEuclid,
  inverseMod,
  EUCLID_TOP,
  CLAIMS,
  type ClaimName,
  INDUCTION_TOP,
  inductionRows,
  inductionVerdict,
  allArrows,
  ARROW_LETTERS,
  arrowReport,
  elementsOf,
  REGIONS,
  regionElements,
  regionWords,
  VENN_EXPRESSIONS,
  VENN_SETS,
  VENN_U,
} from "@/lib/viz/discrete";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Discrete maths and proof against Python: every set the Venn visual
 * builds, worked out with Python's own sets, and every region it fills,
 * worked out over the eight rows of itertools.product.
 */

const UNIVERSE = `U = set(range(1, ${VENN_U.length + 1}))\nA = ${VENN_SETS.A.python}\nB = ${VENN_SETS.B.python}\nC = ${VENN_SETS.C.python}\n`;

describe("the Venn visual's regions", () => {
  it("has numbers in every region, so equal numbers mean equal regions", () => {
    expect(REGIONS).toHaveLength(8);
    for (const r of REGIONS) expect(regionElements(r).length, regionWords(r)).toBeGreaterThan(0);
    expect(regionWords({ a: true, b: false, c: true })).toBe("A and C, not B");
    expect(regionWords({ a: false, b: false, c: false })).toBe("none of A, B, C");
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the Venn visual against Python", () => {
  it("finds the numbers in each set that Python's sets find", () => {
    const results = runPython(VENN_EXPRESSIONS.map((e) => ({ code: UNIVERSE, value: `sorted(${e.python})` })));
    VENN_EXPRESSIONS.forEach((e, i) => {
      expect(results[i].value, e.text).toEqual({ ok: true, json: elementsOf(e) });
    });
  });

  it("fills the regions that membership tests over every row fill", () => {
    // Each region as a row of three truth values; a set as Python's own test on one element.
    const membership = (python: string) =>
      python.replace(/U - \(([^)]*)\)/g, "not ($1)").replace(/U - (\w)/g, "not $1");
    const results = runPython(
      VENN_EXPRESSIONS.map((e) => ({
        code: "import itertools",
        value: `[bool(${membership(e.python).replace(/\|/g, " or ").replace(/&/g, " and ").replace(/ - /g, " and not ")}) for A, B, C in itertools.product([True, False], repeat=3)]`,
      })),
    );
    VENN_EXPRESSIONS.forEach((e, i) => {
      expect(results[i].value, e.text).toEqual({ ok: true, json: REGIONS.map(e.holds) });
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the arrow visual against Python", () => {
  it("says which functions are injective, surjective and invertible, for every function it can draw", () => {
    const sizes = [3, 4, 5];
    const results = runPython(
      sizes.map((size) => ({
        code: `import itertools\nB = ${JSON.stringify(ARROW_LETTERS.slice(0, size))}\n`,
        value:
          "[[len(set(f)) == len(f), set(f) == set(B), sorted(set(f)), [b for b in B if b not in f]] for f in itertools.product(B, repeat=4)]",
      })),
    );
    sizes.forEach((size, i) => {
      const reports = allArrows(size).map((f) => {
        const r = arrowReport(f, size);
        return [r.injective, r.surjective, r.image, r.missed];
      });
      expect(results[i].value, `B of ${size}`).toEqual({ ok: true, json: reports });
    });
    for (const f of allArrows(4)) {
      const r = arrowReport(f, 4);
      expect(r.inverse !== null, f.join("")).toBe(r.injective && r.surjective);
      if (r.inverse) for (const [b, a] of r.inverse) expect(f[a - 1]).toBe(b);
      if (r.clash) expect(f[r.clash[0] - 1]).toBe(f[r.clash[1] - 1]);
    }
  });
});

describe("the induction visual's verdicts", () => {
  it("starts 2ⁿ > n² at 5, and breaks the chains it should", () => {
    expect(inductionVerdict("2ⁿ > n²", 5).kind).toBe("chain");
    expect(inductionVerdict("2ⁿ > n²", 0)).toEqual({ kind: "step", at: 1 });
    expect(inductionVerdict("2ⁿ > n²", 3)).toEqual({ kind: "base", at: 3 });
    expect(inductionVerdict("n² − n + 11 is prime", 0)).toEqual({ kind: "step", at: 10 });
    expect(inductionVerdict("n = n + 1", 0)).toEqual({ kind: "base", at: 0 });
    expect(inductionRows("n = n + 1").every((r) => r.step)).toBe(true);
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the induction visual against Python", () => {
  it("tests each claim at every n as Python does", () => {
    const names = Object.keys(CLAIMS) as ClaimName[];
    const results = runPython(
      names.map((name) => ({
        code: "def is_prime(m):\n    return m > 1 and all(m % d for d in range(2, int(m ** 0.5) + 1))\n",
        value: `[${CLAIMS[name].python} for n in range(${INDUCTION_TOP + 2})]`,
      })),
    );
    names.forEach((name, i) => {
      const expected = Array.from({ length: INDUCTION_TOP + 2 }, (_, n) => CLAIMS[name].holds(n));
      expect(results[i].value, name).toEqual({ ok: true, json: expected });
    });
  });
});

describe("the Euclid visual's rows", () => {
  it("keeps r = s·a + t·b on every row, and ends at the greatest common divisor", () => {
    expect(extendedEuclid(240, 46)).toMatchObject({ gcd: 2, s: -9, t: 47 });
    for (let a = 1; a <= 40; a++)
      for (let b = 1; b <= 40; b++)
        for (const row of extendedEuclid(a, b).rows) expect(row.s * a + row.t * b, `${a}, ${b}`).toBe(row.r);
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the Euclid visual against Python", () => {
  it("finds math.gcd, and the inverse pow(a, -1, n) finds, for every pair the sliders reach", () => {
    const [result] = runPython([
      {
        code: `import math\n\ndef inverse(a, n):\n    try:\n        return pow(a, -1, n)\n    except ValueError:\n        return None\n`,
        value: `[[math.gcd(a, b), inverse(a, b)] for a in range(1, ${EUCLID_TOP + 1}) for b in range(1, ${EUCLID_TOP + 1})]`,
      },
    ]);
    expect(result.value?.ok).toBe(true);
    const expected = (result.value as { ok: true; json: [number, number | null][] }).json;
    let i = 0;
    for (let a = 1; a <= EUCLID_TOP; a++)
      for (let b = 1; b <= EUCLID_TOP; b++) {
        const [gcd, inverse] = expected[i++];
        expect(extendedEuclid(a, b).gcd, `gcd(${a}, ${b})`).toBe(gcd);
        expect(inverseMod(a, b), `${a} mod ${b}`).toBe(inverse);
      }
  });
});

describe("the graph visual's report", () => {
  it("counts degrees, components and cycles on a few known graphs", () => {
    expect(ALL_EDGES).toHaveLength(15);
    const path = graphReport([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ]);
    expect(path).toMatchObject({ degrees: [1, 2, 2, 2, 2, 1], tree: true, cycle: false });
    const triangle = graphReport([
      [0, 1],
      [1, 2],
      [0, 2],
    ]);
    expect(triangle).toMatchObject({ components: [[0, 1, 2], [3], [4], [5]], cycle: true, tree: false });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the graph visual against Python", () => {
  it("finds the components and cycles Python finds, for every graph on six vertices", () => {
    const edges = ALL_EDGES.map(([u, v]) => `(${u}, ${v})`).join(", ");
    const [result] = runPython([
      {
        code: `EDGES = [${edges}]

def report(mask):
    chosen = [e for i, e in enumerate(EDGES) if mask >> i & 1]
    neighbours = {v: set() for v in range(6)}
    for u, v in chosen:
        neighbours[u].add(v)
        neighbours[v].add(u)
    seen, parts = set(), []
    for start in range(6):
        if start in seen:
            continue
        part, stack = [], [start]
        seen.add(start)
        while stack:
            v = stack.pop()
            part.append(v)
            for w in neighbours[v] - seen:
                seen.add(w)
                stack.append(w)
        parts.append(sorted(part))
    # An edge whose ends are already joined closes a cycle.
    root = list(range(6))
    def find(v):
        while root[v] != v:
            v = root[v]
        return v
    cycle = False
    for u, v in chosen:
        a, b = find(u), find(v)
        if a == b:
            cycle = True
        else:
            root[a] = b
    return [len(chosen), parts, cycle]
`,
        value: "[report(mask) for mask in range(2 ** 15)]",
      },
    ]);
    expect(result.value?.ok).toBe(true);
    const expected = (result.value as { ok: true; json: [number, number[][], boolean][] }).json;
    expected.forEach(([count, parts, cycle], mask) => {
      const chosen = ALL_EDGES.filter((_, i) => (mask >> i) & 1);
      const report = graphReport(chosen);
      expect(report.edges, String(mask)).toBe(count);
      expect(report.components, String(mask)).toEqual(parts);
      expect(report.cycle, String(mask)).toBe(cycle);
    });
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the visual on Euclid's proof against Python", () => {
  it("multiplies every choice of primes, adds 1, and factorises the result as Python does", () => {
    const choices = Array.from({ length: 2 ** EUCLID_PRIMES.length - 1 }, (_, i) =>
      EUCLID_PRIMES.filter((_, j) => (i + 1) & (1 << j)),
    );
    const results = runPython(
      choices.map((primes) => ({
        code: "def factors(n):\n    out, d = [], 2\n    while d * d <= n:\n        while n % d == 0:\n            out.append(d)\n            n //= d\n        d += 1\n    return out + ([n] if n > 1 else [])\n",
        value: `(lambda n: [n, factors(n), [n % p for p in ${JSON.stringify(primes)}]])(__import__('math').prod(${JSON.stringify(primes)}) + 1)`,
      })),
    );
    choices.forEach((primes, i) => {
      const e = euclidNumber(primes);
      expect(results[i].value, primes.join(", ")).toEqual({ ok: true, json: [e.n, e.factors, e.remainders] });
      expect(e.remainders.every((r) => r === 1)).toBe(true);
      expect(e.factors.some((f) => primes.includes(f as (typeof EUCLID_PRIMES)[number]))).toBe(false);
    });
    expect(euclidNumber(EUCLID_PRIMES).factors).toEqual([59, 509]);
  });
});
