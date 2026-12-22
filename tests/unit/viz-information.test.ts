import { describe, expect, it } from "vitest";
import { INFO_PY } from "@/content/information";
import {
  bestFit,
  capacity,
  CELL_MOST,
  CELL_NAMES,
  cellView,
  CHANNEL_NAMES,
  channelRows,
  CODER_LETTERS,
  CODER_MODEL_NAMES,
  CODER_MODELS,
  CODER_MOST,
  coderView,
  codewords,
  FIT_MIDDLES,
  FIT_SPREADS,
  fitAt,
  FOUR_NAMES,
  FOUR_PRESETS,
  fourOutcomes,
  HUFFMAN_LETTERS,
  HUFFMAN_NAMES,
  HUFFMAN_SOURCES,
  huffmanStages,
  PAIR_LAWS,
  PAIR_NAMES,
  pairView,
  PEAK_NAMES,
  throughChannel,
} from "@/lib/viz/information";
import { hasPython, runPython } from "./support/python";

/**
 * The visuals of Information theory against Python: every entropy,
 * divergence, capacity, codeword and interval they show is worked out again
 * with the helpers the bank's checks use (INFO_PY in content/information.ts),
 * by a different road where there is one: mutual information as a KL
 * divergence, a capacity by climbing, the best code by trying every list of
 * lengths, and the coder's interval in exact Fractions.
 */

/** Runs one Python expression after INFO_PY, and returns its value as JSON. */
function python<T>(value: string, more = ""): T {
  const [result] = runPython([{ code: INFO_PY + more, value }]);
  expect(result.value, JSON.stringify(result.value).slice(0, 400)).toMatchObject({ ok: true });
  return (result.value as { json: T }).json;
}

const close = (a: number, b: number, digits = 9) => expect(a).toBeCloseTo(b, digits);

describe.runIf(hasPython)("four outcomes", () => {
  it("gives every chance, surprise and share, and the entropy, however the weights are set", () => {
    const cases = [...FOUR_NAMES.map((name) => [...FOUR_PRESETS[name]]), [8, 0, 3, 1], [0, 0, 1, 0], [1, 8, 8, 8]];
    const got = python<[number, number[]][]>(
      `[[ent(dist(ws)), [-(w / sum(ws)) * math.log2(w / sum(ws)) if w else 0 for w in ws]] for ws in ${JSON.stringify(cases)}]`,
    );
    cases.forEach((weights, k) => {
      const at = fourOutcomes(weights);
      close(at.entropy, got[k][0]);
      at.rows.forEach((row, i) => close(row.share, got[k][1][i]));
      expect(at.entropy).toBeLessThanOrEqual(at.most + 1e-12);
    });
    expect(fourOutcomes([0, 0, 0, 0])).toMatchObject({ entropy: 0, total: 0 });
  });
});

describe.runIf(hasPython)("a pair's entropy", () => {
  it("splits the same way in Python, and conditioning lowers it on average but not always", () => {
    const got = python<number[][]>(
      `[[ent(flat(T)), ent(mx(T)), ent(my(T)), hxgy(T), hygx(T), ent(mx(T)) - mi(T)] + [ent([r[j] / my(T)[j] for r in T]) for j in range(len(T[0]))] for T in map(joint, ${JSON.stringify(PAIR_NAMES.map((name) => PAIR_LAWS[name].cells))})]`,
    );
    PAIR_NAMES.forEach((name, k) => {
      const at = pairView(name);
      const [hxy, hx, hy, xGivenY, yGivenX, again, ...given] = got[k];
      close(at.hxy, hxy);
      close(at.hx, hx);
      close(at.hy, hy);
      close(at.xGivenY, xGivenY);
      close(at.xGivenY, again);
      close(at.yGivenX, yGivenX);
      close(at.hx + at.yGivenX, hxy);
      expect(at.given).toHaveLength(given.length);
      at.given.forEach((h, j) => close(h, given[j]));
      expect(at.xGivenY).toBeLessThanOrEqual(at.hx + 1e-12);
    });
    // The lesson says that one value of Y can leave X with more entropy than it had.
    const alarm = pairView("Rare alarm");
    expect(alarm.given[0]).toBeGreaterThan(alarm.hx);
  });
});

describe.runIf(hasPython)("one bell on two peaks", () => {
  const PY = `
pts = [i / 4 - 6 for i in range(49)]
def law_(w):
    t = math.fsum(w)
    return [v / t for v in w]
def target(share): return law_([share * npdf(-2.5, 0.75)(x) + (1 - share) * npdf(2.5, 0.75)(x) for x in pts])
def model(m, s): return law_([npdf(m, s)(x) for x in pts])
ms = [-4 + i / 4 for i in range(33)]
ss = [0.5 + i / 4 for i in range(13)]
def find(p, f): return min(((round(f(p, model(m, s)), 9), m, s) for m in ms for s in ss))
`;
  it("finds the same divergences and the same best bells", () => {
    const at = [
      [1, 1.5],
      [-4, 0.5],
      [2.5, 3.5],
    ];
    const got = python<{ values: number[][]; forward: number[]; reverse: number[] }[]>(
      `[{"values": [[kl(p, model(m, s)), kl(model(m, s), p)] for m, s in ${JSON.stringify(at)}], "forward": find(p, kl), "reverse": find(p, lambda a, b: kl(b, a))} for p in (target(0.5), target(0.7))]`,
      PY,
    );
    PEAK_NAMES.forEach((name, k) => {
      at.forEach(([m, s], i) => {
        const fit = fitAt(name, m, s);
        close(fit.forward, got[k].values[i][0], 8);
        close(fit.reverse, got[k].values[i][1], 8);
      });
      for (const direction of ["forward", "reverse"] as const) {
        const fit = bestFit(name, direction);
        const [value, m, s] = got[k][direction];
        close(fit[direction], value, 8);
        expect([fit.m, fit.s], `${name}, ${direction}`).toEqual([m, s]);
      }
    });
    // What the visual's words say: forward covers both peaks, reverse sits on one.
    expect(bestFit("Equal peaks", "forward").m).toBe(0);
    expect(Math.abs(bestFit("Equal peaks", "reverse").m)).toBe(2.5);
    expect(bestFit("One peak larger", "reverse").m).toBe(-2.5);
    expect(FIT_MIDDLES.max).toBe(4);
    expect(FIT_SPREADS.max).toBe(3.5);
  });
});

describe.runIf(hasPython)("a density cut into cells", () => {
  it("has the entropy Python finds, less k, nearing the density's own", () => {
    const got = python<[number[], number][]>(
      `[[[cells(G, lo, hi, 2.0 ** -k) for k in range(${CELL_MOST + 1})], h / math.log(2)] for G, lo, hi, h in [(Phi, -8, 8, dent(npdf(0, 1), -12, 12)), (lambda x: 1 - math.exp(-x), 0, 32, dent(lambda x: math.exp(-x), 0, 40)), (lambda x: x / 2, 0, 2, dent(lambda x: 0.5, 0, 2)), (lambda x: min(2 * x, 1), 0, 1, dent(lambda x: 2.0, 0, 0.5))]]`,
    );
    CELL_NAMES.forEach((name, i) => {
      for (let k = 0; k <= CELL_MOST; k++) close(cellView(name, k).entropy, got[i][0][k], 8);
      close(cellView(name, 0).h, got[i][1], 7);
      close(cellView(name, CELL_MOST).left, got[i][1], 3);
    });
  });
});

describe.runIf(hasPython)("a noisy channel", () => {
  it("lets through the mutual information, at most the capacity", () => {
    const cases = CHANNEL_NAMES.flatMap((name) => [0, 0.1, 0.25, 0.5, 0.9, 1].map((f) => ({ name, f })));
    const got = python<[number[], number][]>(
      `[[[mi(through([1 - F(p), F(p)], W)) for p in ("0", "0.2", "0.5", "0.85")], cap(W)] for W in [[[num(str(v)) for v in r] for r in W] for W in ${JSON.stringify(
        cases.map(({ name, f }) => channelRows(name, f).map((row) => row.map((v) => Number(v.toFixed(6))))),
      )}]]`,
    );
    cases.forEach(({ name, f }, k) => {
      const rows = channelRows(name, f);
      [0, 0.2, 0.5, 0.85].forEach((p, i) => close(throughChannel(rows, p).shared, got[k][0][i], 8));
      const top = capacity(rows);
      close(top.bits, got[k][1], 8);
      close(throughChannel(rows, top.p).shared, top.bits);
    });
  });
});

describe.runIf(hasPython)("Huffman's joins", () => {
  it("end in a prefix code with the least average length there is", () => {
    const cases = HUFFMAN_NAMES.map((name) => {
      const weights = HUFFMAN_SOURCES[name];
      const stages = huffmanStages(weights);
      expect(stages).toHaveLength(weights.length);
      expect(stages.at(-1)).toHaveLength(1);
      const words = codewords(stages.at(-1)!);
      return { weights, words: weights.map((_, i) => words[HUFFMAN_LETTERS[i]]) };
    });
    const got = python<[number, boolean, number][]>(
      `[[out(best(c["weights"])), free(c["words"]), out(kraft([len(w) for w in c["words"]]))] for c in ${JSON.stringify(cases)}]`,
    );
    cases.forEach(({ weights, words }, k) => {
      expect(weights.reduce<number>((sum, w, i) => sum + w * words[i].length, 0)).toBe(got[k][0]);
      expect(got[k][1]).toBe(true);
      expect(got[k][2]).toBe(1);
    });
  });
});

describe.runIf(hasPython)("an arithmetic coder", () => {
  it("keeps the exact interval, names it in the fewest bits, and those bits decode to the message", () => {
    const messages = ["", "a", "c", "aab", "abcabc", "aaaaaaaaaa", "cccccccccc", "bacbacbacb"];
    const cases = CODER_MODEL_NAMES.flatMap((name) => messages.map((message) => ({ name, message })));
    const got = python<[number, number, string, string, number, string, string][]>(
      `[(lambda model, msg: (lambda lo, hi: [float(lo), float(hi), shortest(lo, hi), decode(model, shortest(lo, hi), len(msg)) if msg else "", bits(hi - lo), str(lo), str(hi)])(*interval(model, msg)))({c: F(w, 10) for c, w in zip("abc", ws)}, msg) for ws, msg in ${JSON.stringify(
        cases.map(({ name, message }) => [CODER_MODELS[name], message]),
      )}]`,
    );
    cases.forEach(({ name, message }, k) => {
      const at = coderView(name, message);
      const [lo, hi, bits, decoded, cost] = got[k];
      close(Number(at.low), lo, 12);
      close(Number(at.high), hi, 12);
      expect(at.bits, `${name}: ${message}`).toBe(bits);
      expect(decoded).toBe(message);
      close(at.cost, cost, 8);
      expect(at.bits.length).toBeLessThanOrEqual(at.enough);
      expect(at.from).toBeGreaterThanOrEqual(0);
      expect(at.to).toBeLessThanOrEqual(1 + 1e-6);
    });
    expect(CODER_LETTERS.join("")).toBe("abc");
    expect(Math.max(...messages.map((m) => m.length))).toBe(CODER_MOST);
  });
});
