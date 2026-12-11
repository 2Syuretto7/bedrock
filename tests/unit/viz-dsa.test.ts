import { describe, expect, it } from "vitest";
import { appendProgram, appendSteps, appendTotals, GROWTH_RULES, MOST_APPENDS } from "@/lib/viz/amortised";
import { PIVOT_RULES, QUICK_INPUT_NAMES, QUICK_INPUTS, quickFrames, quickProgram } from "@/lib/viz/quicksort";
import { bstHeight, bstNodes, bstProgram, INSERT_ORDER_NAMES, INSERT_ORDERS } from "@/lib/viz/bst";
import { BUCKET_COUNTS, GROWTHS, hashProgram, hashState, KEY_SET_NAMES, KEY_SETS } from "@/lib/viz/hashing";
import { fromHead, LIST_OPERATIONS, listFrames, listProgram } from "@/lib/viz/linked";
import { dominant, RECURRENCES, recurrenceProgram, treeLevels, treeTotal } from "@/lib/viz/recurrences";
import { queensPrinted, queensProgram, searchFrames, SIZES } from "@/lib/viz/queens";
import { editPrinted, editProgram, editTable, PAIRS, walkBack } from "@/lib/viz/edit-grid";
import { COIN_SETS, coinsFor, fillFrames, greedyCount, tablePrinted, tableProgram } from "@/lib/viz/coin-table";
import { pickFrames, pickProgram, RULES } from "@/lib/viz/intervals";
import { ALGORITHMS, EDGES, weightedFrames, weightedPrinted, weightedProgram } from "@/lib/viz/weighted";
import { hasPython, runPython } from "./support/python";

/**
 * The newer visuals of Data structures and algorithms against real Python:
 * an array that grows as it is appended to, every partition quicksort
 * makes, a recurrence's tree of calls, level by level, a linked list
 * being reversed or added to, keys falling into a hash table's buckets,
 * a binary search tree built a key at a time, three greedy algorithms
 * on a weighted graph, and three greedy rules for choosing meetings.
 */

describe.runIf(hasPython)("the appends visual", () => {
  const cases = GROWTH_RULES.flatMap((rule) => [1, 2, 5, 17, 33, MOST_APPENDS].map((n) => ({ rule, n })));

  it("prints the copies and the room that Python prints, for every rule", () => {
    const results = runPython(cases.map(({ rule, n }) => ({ code: appendProgram(rule, n).join("\n") + "\n" })));
    cases.forEach(({ rule, n }, i) => {
      const steps = appendSteps(rule, n);
      const { copies } = appendTotals(rule, n);
      expect(results[i].printed, `${rule}, ${n} appends`).toBe(`${copies} ${steps[steps.length - 1].capacity}\n`);
    });
  });

  it("makes doubling cost under three a step and adding a fixed amount cost more as it grows", () => {
    for (let n = 1; n <= MOST_APPENDS; n++) expect(appendTotals("Double", n).average).toBeLessThan(3);
    expect(appendTotals("Add 4", MOST_APPENDS).average).toBeGreaterThan(appendTotals("Add 4", 16).average);
  });
});

const TRACE_QUICK = `
import json

def frames(xs, middle):
    out, count = [], [0]
    def sort(lo, hi, depth):
        if lo >= hi:
            return
        if middle:
            mid = (lo + hi) // 2
            xs[mid], xs[hi] = xs[hi], xs[mid]
        pivot, i = xs[hi], lo
        for j in range(lo, hi):
            count[0] += 1
            if xs[j] < pivot:
                xs[i], xs[j] = xs[j], xs[i]
                i += 1
        xs[i], xs[hi] = xs[hi], xs[i]
        out.append([lo, hi, pivot, i, depth, list(xs), count[0]])
        sort(lo, i - 1, depth + 1)
        sort(i + 1, hi, depth + 1)
    sort(0, len(xs) - 1, 1)
    return out
`;

describe.runIf(hasPython)("the partition visual", () => {
  const cases = QUICK_INPUT_NAMES.flatMap((input) => PIVOT_RULES.map((rule) => ({ input, rule })));

  it("partitions as Python does, step by step", () => {
    const results = runPython(
      cases.map(({ input, rule }) => ({
        code: TRACE_QUICK,
        value: `frames(${JSON.stringify(QUICK_INPUTS[input])}, ${rule === "Middle item" ? "True" : "False"})`,
      })),
    );
    cases.forEach(({ input, rule }, i) => {
      const ours = quickFrames(QUICK_INPUTS[input], rule).map((f) => [
        f.lo,
        f.hi,
        f.pivot,
        f.at,
        f.depth,
        f.xs,
        f.comparisons,
      ]);
      expect(results[i].value, `${input}, ${rule}`).toEqual({ ok: true, json: ours });
    });
  });

  it("prints what the program it shows prints", () => {
    const results = runPython(
      cases.map(({ input, rule }) => ({ code: quickProgram(QUICK_INPUTS[input], rule).join("\n") + "\n" })),
    );
    cases.forEach(({ input, rule }, i) => {
      const frames = quickFrames(QUICK_INPUTS[input], rule);
      const last = frames[frames.length - 1];
      expect(results[i].printed, `${input}, ${rule}`).toBe(`[${last.xs.join(", ")}] ${last.comparisons}\n`);
    });
  });

  it("takes 36 comparisons on a sorted list with the last item as pivot, and far fewer with the middle", () => {
    const sorted = quickFrames(QUICK_INPUTS["Already sorted"], "Last item");
    expect(sorted[sorted.length - 1].comparisons).toBe(36);
    const middle = quickFrames(QUICK_INPUTS["Already sorted"], "Middle item");
    expect(middle[middle.length - 1].comparisons).toBeLessThan(20);
  });
});

describe.runIf(hasPython)("the recursion-tree visual", () => {
  const cases = RECURRENCES.flatMap((r) => [1, 3, 6, 10].map((k) => ({ r, k })));

  it("adds its levels up to what the program it shows prints", () => {
    const results = runPython(cases.map(({ r, k }) => ({ code: recurrenceProgram(r, k).join("\n") + "\n" })));
    cases.forEach(({ r, k }, i) => {
      expect(results[i].printed, `${r.text} at n = ${r.b ** k}`).toBe(`${treeTotal(r, k)}\n`);
    });
  });

  it("counts the calls and the work on each level as Python's tree of calls does", () => {
    const code = `
def levels(a, b, d, n):
    out = {}
    def walk(m, depth):
        calls, work = out.get(depth, (0, 0))
        out[depth] = (calls + 1, work + (1 if m == 1 else m ** d))
        if m > 1:
            for _ in range(a):
                walk(m // b, depth + 1)
    walk(n, 0)
    return [list(out[i]) for i in range(len(out))]
`;
    const small = cases.filter(({ r, k }) => r.a ** k <= 5000);
    const results = runPython(
      small.map(({ r, k }) => ({ code, value: `levels(${r.a}, ${r.b}, ${r.d}, ${r.b ** k})` })),
    );
    small.forEach(({ r, k }, i) => {
      const ours = treeLevels(r, k).map((l) => [l.calls, l.total]);
      expect(results[i].value, `${r.text} at n = ${r.b ** k}`).toEqual({ ok: true, json: ours });
    });
  });

  it("names the end of the tree that the levels' totals say carries the work", () => {
    for (const r of RECURRENCES) {
      const [top, next] = treeLevels(r, 8).map((l) => l.total);
      const shape = dominant(r);
      if (shape === "top") expect(next, r.text).toBeLessThan(top);
      else if (shape === "even") expect(next, r.text).toBe(top);
      else expect(next, r.text).toBeGreaterThan(top);
    }
  });
});

const TRACE_LIST = `
class Node:
    made = []

    def __init__(self, value, next=None):
        self.value = value
        self.next = next
        Node.made.append(self)


def state(head, names):
    at = lambda n: None if n is None else Node.made.index(n)
    return {
        "values": [n.value for n in Node.made],
        "next": [at(n.next) for n in Node.made],
        "head": at(head),
        "names": {k: at(v) for k, v in names.items()},
    }


def frames(op):
    Node.made = []
    d = Node(8)
    c = Node(7, d)
    b = Node(4, c)
    a = Node(2, b)
    Node.made = [a, b, c, d]
    head = a
    out = [state(head, {})]
    if op == "Reverse":
        prev, node = None, head
        out.append(state(head, {"prev": prev, "node": node}))
        while node is not None:
            after = node.next
            node.next = prev
            prev = node
            node = after
            out.append(state(head, {"prev": prev, "node": node, "after": after}))
        head = prev
        out.append(state(head, {"prev": prev, "node": node}))
        return out
    v = int(op.split()[1])
    new = Node(v)
    out.append(state(head, {"new": new}))
    if head is None or head.value >= v:
        new.next = head
        head = new
        out.append(state(head, {"new": new}))
        return out
    node = head
    out.append(state(head, {"new": new, "node": node}))
    while node.next is not None and node.next.value < v:
        node = node.next
        out.append(state(head, {"new": new, "node": node}))
    new.next = node.next
    out.append(state(head, {"new": new, "node": node}))
    node.next = new
    out.append(state(head, {"new": new, "node": node}))
    return out
`;

describe.runIf(hasPython)("the linked-list visual", () => {
  it("moves every next and every name as Python does", () => {
    const results = runPython(
      LIST_OPERATIONS.map((op) => ({ code: TRACE_LIST, value: `frames(${JSON.stringify(op)})` })),
    );
    LIST_OPERATIONS.forEach((op, i) => {
      const ours = listFrames(op).map(({ values, next, head, names }) => ({ values, next, head, names }));
      expect(results[i].value, op).toEqual({ ok: true, json: ours });
    });
  });

  it("prints the list it shows at the end", () => {
    const results = runPython(LIST_OPERATIONS.map((op) => ({ code: listProgram(op).join("\n") + "\n" })));
    LIST_OPERATIONS.forEach((op, i) => {
      const frames = listFrames(op);
      expect(results[i].printed, op).toBe(`[${fromHead(frames[frames.length - 1]).join(", ")}]\n`);
    });
  });
});

describe.runIf(hasPython)("the hash-table visual", () => {
  const cases = KEY_SET_NAMES.flatMap((set) =>
    BUCKET_COUNTS.flatMap((m) => GROWTHS.flatMap((growth) => [0, 1, 5, 9, 12].map((n) => ({ set, m, growth, n })))),
  );

  it("puts every key in the bucket Python's hash puts it in, and prints what the program prints", () => {
    const results = runPython(
      cases.map(({ set, m, growth, n }) => ({
        code: hashProgram(KEY_SETS[set], m, growth, n).join("\n") + "\n",
        value: "buckets",
      })),
    );
    cases.forEach(({ set, m, growth, n }, i) => {
      const { buckets } = hashState(KEY_SETS[set], m, growth, n);
      const label = `${set}, ${m} buckets, ${growth}, ${n} keys`;
      expect(results[i].value, label).toEqual({ ok: true, json: buckets });
      expect(results[i].printed, label).toBe(`${buckets.length} ${Math.max(...buckets.map((b) => b.length))}\n`);
    });
  });
});

const TRACE_BST = `
def place(keys):
    left, right, out = {}, {}, []
    root = None
    for key in keys:
        if root is None:
            root = key
            out.append([key, None, 0, 0])
            continue
        at, depth, comparisons = root, 0, 0
        while True:
            comparisons += 1
            depth += 1
            side = left if key < at else right
            if at not in side:
                side[at] = key
                out.append([key, at, depth, comparisons])
                break
            at = side[at]
    ranks = sorted(keys)
    return [row[:3] + [ranks.index(row[0]), row[3]] for row in out]
`;

describe.runIf(hasPython)("the search-tree visual", () => {
  const cases = INSERT_ORDER_NAMES.flatMap((order) => [0, 1, 4, 9].map((n) => ({ order, n })));

  it("places every key where Python's insert puts it, and prints what the program prints", () => {
    const placed = runPython(
      cases.map(({ order, n }) => ({
        code: TRACE_BST,
        value: `place(${JSON.stringify(INSERT_ORDERS[order].slice(0, n))})`,
      })),
    );
    const printed = runPython(
      cases.map(({ order, n }) => ({ code: bstProgram(INSERT_ORDERS[order], n).join("\n") + "\n" })),
    );
    cases.forEach(({ order, n }, i) => {
      const nodes = bstNodes(INSERT_ORDERS[order], n);
      const label = `${order}, ${n} keys`;
      expect(placed[i].value, label).toEqual({
        ok: true,
        json: nodes.map((x) => [x.key, x.parent, x.depth, x.rank, x.comparisons]),
      });
      const sorted = [...INSERT_ORDERS[order].slice(0, n)].sort((a, b) => a - b);
      expect(printed[i].printed, label).toBe(`${bstHeight(nodes)} [${sorted.join(", ")}]\n`);
    });
  });

  it("makes a path of sorted keys and a short tree of the middle first", () => {
    expect(bstHeight(bstNodes(INSERT_ORDERS.Sorted, 9))).toBe(8);
    expect(bstHeight(bstNodes(INSERT_ORDERS["Middle first"], 9))).toBe(3);
  });
});

describe.runIf(hasPython)("the weighted-graph visual", () => {
  it("ends where the Python program for each algorithm ends", () => {
    const results = runPython(ALGORITHMS.map((a) => ({ code: weightedProgram(a).join("\n") + "\n" })));
    ALGORITHMS.forEach((a, i) => expect(results[i].printed, a).toBe(weightedPrinted(a)));
  });

  it("finds the distances that relaxing every edge again and again finds, and a lightest spanning tree", () => {
    const [check] = runPython([
      {
        code: `edges = ${JSON.stringify(EDGES.map(([a, b, w]) => [a, b, w]))}
dist = {v: float("inf") for v in "ABCDEF"}
dist["A"] = 0
for _ in range(6):
    for a, b, w in edges:
        dist[b] = min(dist[b], dist[a] + w)
        dist[a] = min(dist[a], dist[b] + w)
from itertools import combinations
def spans(tree):
    leader = {v: v for v in "ABCDEF"}
    def find(v):
        while leader[v] != v:
            v = leader[v]
        return v
    for a, b, w in tree:
        if find(a) == find(b):
            return False
        leader[find(a)] = find(b)
    return True
lightest = min(sum(w for a, b, w in t) for t in combinations(edges, 5) if spans(t))
`,
        value: "[[dist[v] for v in 'ABCDEF'], lightest]",
      },
    ]);
    const dijkstra = weightedFrames("Dijkstra from A");
    const last = dijkstra[dijkstra.length - 1];
    expect(check.value).toEqual({
      ok: true,
      json: [["A", "B", "C", "D", "E", "F"].map((v) => last.best[v as "A"]), 13],
    });
    for (const a of ["Prim from A", "Kruskal"] as const) {
      const frames = weightedFrames(a);
      expect(
        frames[frames.length - 1].tree.reduce((t, e) => t + e[2], 0),
        a,
      ).toBe(13);
    }
  });
});

describe.runIf(hasPython)("the meetings visual", () => {
  it("keeps the meetings Python keeps, for every rule", () => {
    const results = runPython(RULES.map((r) => ({ code: pickProgram(r).join("\n") + "\n" })));
    RULES.forEach((r, i) => {
      const frames = pickFrames(r);
      const chosen = frames[frames.length - 1].chosen;
      expect(results[i].printed, r).toBe(`${chosen.join(" ")} ${chosen.length}\n`);
    });
  });

  it("keeps four meetings by earliest finish, the most that fit, and fewer by the other rules", () => {
    const kept = (r: (typeof RULES)[number]) => pickFrames(r).at(-1)!.chosen.length;
    expect(RULES.map(kept)).toEqual([2, 3, 4]);
  });
});

describe.runIf(hasPython)("the coin table visual", () => {
  it("fills the table Python fills, for every set of coins", () => {
    const results = runPython(COIN_SETS.map((s) => ({ code: tableProgram(s).join("\n") + "\n" })));
    COIN_SETS.forEach((s, i) => expect(results[i].printed, s).toBe(tablePrinted(s)));
  });

  it("reads each amount back into coins that make it, and shows where greedy change loses", () => {
    for (const s of COIN_SETS) {
      const best = fillFrames(s).at(-1)!.best;
      best.forEach((b, a) => {
        const coins = coinsFor(s, a);
        if (b === null) expect(coins, `${s} ${a}`).toBeNull();
        else {
          expect(coins!.length, `${s} ${a}`).toBe(b);
          expect(
            coins!.reduce((t, c) => t + c, 0),
            `${s} ${a}`,
          ).toBe(a);
        }
      });
    }
    expect([greedyCount("1, 3 and 4", 6), fillFrames("1, 3 and 4")[6].best[6]]).toEqual([3, 2]);
    expect([greedyCount("1, 5, 6 and 9", 11), fillFrames("1, 5, 6 and 9")[11].best[11]]).toEqual([3, 2]);
    expect([greedyCount("2 and 5", 6), fillFrames("2 and 5")[6].best[6]]).toEqual([null, 3]);
  });
});

describe.runIf(hasPython)("the edit distance visual", () => {
  it("finds the distance and the edits Python finds, for every pair of words", () => {
    const results = runPython(PAIRS.map((p) => ({ code: editProgram(p).join("\n") + "\n" })));
    PAIRS.forEach((p, i) => expect(results[i].printed, p).toBe(editPrinted(p)));
  });

  it("walks back along cells that each cost what the edits say", () => {
    expect(PAIRS.map((p) => editTable(p).at(-1)!.at(-1))).toEqual([3, 3, 3]);
    for (const p of PAIRS) {
      const { edits } = walkBack(p);
      expect(edits.filter((e) => e.kind !== "keep").length, p).toBe(editTable(p).at(-1)!.at(-1));
    }
  });
});

describe.runIf(hasPython)("the queens visual", () => {
  it("finds the board and tries the squares Python does, for every size", () => {
    const results = runPython(SIZES.map((s) => ({ code: queensProgram(s).join("\n") + "\n" })));
    SIZES.forEach((s, i) => expect(results[i].printed, s).toBe(queensPrinted(s)));
  });

  it("ends on a board where no queen attacks another", () => {
    for (const s of SIZES) {
      const { queens, action } = searchFrames(s).at(-1)!;
      expect(action, s).toBe("found");
      queens.forEach((c, r) =>
        queens.slice(r + 1).forEach((d, k) => {
          expect(c === d || Math.abs(c - d) === k + 1, `${s}: rows ${r} and ${r + k + 1}`).toBe(false);
        }),
      );
    }
  });
});
