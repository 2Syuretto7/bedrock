import { describe, expect, it } from "vitest";
import { COMMITS, hunt } from "@/lib/viz/bisect-hunt";
import { BRANCHES, keyOf, LOCKS, PYTHONS, RESTORE_NAMES, restoreKeys, SAVED, search } from "@/lib/viz/cache-search";
import { CONDITIONS, type JobId, JOBS, MAY_FAIL, runJobs, workflow } from "@/lib/viz/job-graph";
import { type Change, CHANGES, MINUTES, rounds } from "@/lib/viz/merge-queue";
import { fits, INDEX, PROJECT_NAMES, PROJECTS, resolve, versionsOf } from "@/lib/viz/resolver";
import { reached, REWRITE_NAMES, REWRITES } from "@/lib/viz/rewrite-history";
import { FILES, SETUP, shards, SPLITS, wait } from "@/lib/viz/test-shards";
import { opsJob } from "./support/ops";
import { runPython } from "./support/python";
import { keptByGit } from "./support/rewrites";
import { runShell } from "./support/shell";

/** The visuals of the module on Git, CI and containers, each against the real thing or a model of its own. */

describe("history, written again", () => {
  for (const name of REWRITE_NAMES) {
    const { setup, steps, kept } = REWRITES[name];
    it(`shows what real Git keeps in "${name}", command by command`, () => {
      const real = keptByGit(
        setup,
        steps.map((s) => s.command),
      );
      expect(kept).toEqual(real);
    });
  }

  it("says which commits are left behind, and that a revert leaves none", () => {
    const left = (name: keyof typeof REWRITES) => {
      const last = REWRITES[name].kept.at(-1)!;
      return last.commits.length - reached(last).size;
    };
    expect(left("rebase")).toBe(2);
    expect(left("fixup")).toBe(3);
    expect(left("reset")).toBe(3);
    expect(left("revert")).toBe(0);
  });
});

describe("the hunt for the first bad commit", () => {
  it("tests the commits real Git tests, and ends where it ends, wherever the culprit is and whichever test lies", () => {
    const lies = [0, 1, 2, 3, 4];
    const script = `
git init -q
for i in $(seq 0 ${COMMITS}); do echo "$i" > n; git add n; git commit -q -m "$i"; done
cat > .git/check <<'END'
n=$(cat n); echo "$n" >> .git/tested
[ "$n" -lt "$1" ]; truth=$?
[ "$(wc -l < .git/tested)" -eq "$2" ] && exit $((1 - truth))
exit "$truth"
END
for culprit in $(seq 1 ${COMMITS}); do for lie in ${lies.join(" ")}; do
  : > .git/tested
  git bisect start main main~${COMMITS} > /dev/null
  git bisect run bash .git/check "$culprit" "$lie" > /dev/null
  echo "$culprit $lie: $(tr '\n' ' ' < .git/tested)-> $(git log -1 --format=%s refs/bisect/bad)"
  git bisect reset > /dev/null 2>&1
done; done`;
    const { stdout, stderr } = runShell(script, 60_000);
    expect(stderr).toBe("");
    const mine = Array.from({ length: COMMITS }, (_, i) => i + 1).flatMap((culprit) =>
      lies.map((lie) => {
        const looks = hunt(culprit, lie);
        return `${culprit} ${lie}: ${looks.map((l) => `${l.tested} `).join("")}-> ${looks.at(-1)!.to}\n`;
      }),
    );
    expect(stdout).toBe(mine.join(""));
  }, 60_000);
});

describe("the merge queue", () => {
  it("lands, removes and counts minutes as the second model does, whichever changes break", () => {
    const cases = [false, true].flatMap((clash) =>
      Array.from({ length: 2 ** CHANGES.length }, (_, bits) => ({
        clash,
        broken: CHANGES.filter((_, i) => (bits >> i) & 1),
      })),
    );
    const results = runPython(
      cases.map(({ clash, broken }) =>
        opsJob(
          "",
          `queue(${JSON.stringify(CHANGES)}, lambda on: bool(set(on) & set(${JSON.stringify(broken)})) or (${clash ? "True" : "False"} and {"A", "C"} <= set(on)), ${MINUTES})`,
        ),
      ),
    );
    for (const [i, { clash, broken }] of cases.entries()) {
      const all = rounds(new Set<Change>(broken), clash);
      const removed = all.flatMap((r) => r.groups.filter((g) => g.ends === "removed").map((g) => g.change));
      const out = Object.fromEntries(
        all.flatMap((r, n) =>
          r.groups.filter((g) => g.ends !== "tested again").map((g) => [g.change, (n + 1) * MINUTES]),
        ),
      );
      const runs = all.reduce((n, r) => n + r.groups.length, 0);
      expect(results[i].value, `${broken.join("")} ${clash}`).toMatchObject({ ok: true, json: [out, removed, runs] });
    }
  });
});

describe("the jobs of a workflow", () => {
  it("end as GitHub's rules say, and when, whichever job fails", () => {
    const cases = CONDITIONS.flatMap((condition) => [null, ...MAY_FAIL].map((fails) => ({ condition, fails })));
    const minutes = JSON.stringify(Object.fromEntries(JOBS.map((j) => [j.id, j.minutes])));
    const results = runPython(
      cases.map(({ condition, fails }) =>
        opsJob(
          workflow(condition),
          `[results(shown, ${JSON.stringify(fails ? [fails, "ready"] : [])}), finish(shown, ${minutes})]`,
        ),
      ),
    );
    for (const [i, { condition, fails }] of cases.entries()) {
      const mine = runJobs(fails as JobId | null, condition);
      const [ends, done] = (results[i].value as { json: [Record<string, string>, Record<string, number>] }).json;
      for (const { id } of JOBS) {
        expect(mine[id].result, `${condition}, ${fails} fails: ${id}`).toBe(ends[id]);
        if (fails === null) expect(mine[id].to).toBe(done[id]);
      }
    }
  });
});

describe("the search for a cache", () => {
  it("finds what GitHub's rules say, on every branch, with every key and restore key", () => {
    const saved = JSON.stringify(SAVED.map((s) => [s.key, s.branch]));
    const cases = BRANCHES.flatMap((branch) =>
      PYTHONS.flatMap((python) =>
        LOCKS.flatMap((lock) =>
          RESTORE_NAMES.map((restore) => ({ branch, key: keyOf(python, lock), keys: restoreKeys(restore, python) })),
        ),
      ),
    );
    const results = runPython([
      opsJob(
        JSON.stringify(cases),
        `[list(restored([tuple(s) for s in ${saved}], c["key"], c["keys"], c["branch"])) for c in __import__("json").loads(shown)]`,
      ),
    ]);
    const found = (results[0].value as { json: [string | null, boolean][] }).json;
    cases.forEach(({ branch, key, keys }, i) => {
      const last = search(branch, key, keys).at(-1)!;
      expect([last.found, last.whole && last.found !== null], `${branch} ${key} ${keys.join()}`).toEqual(found[i]);
    });
  });
});

describe("the shards of a test suite", () => {
  it("share out every file, and by time as a heap of the least busy does", () => {
    const sums = (split: (typeof SPLITS)[number], count: number) =>
      shards(count, split)
        .map((m) => m.reduce((a, b) => a + b, 0))
        .sort((a, b) => a - b);
    const python = `
import heapq
def by_time(files, count):
    heap = [0] * count
    for minutes in sorted(files, reverse=True):
        heapq.heappush(heap, heapq.heappop(heap) + minutes)
    return sorted(heap)
def by_number(files, count):
    return sorted(sum(files[i::count]) for i in range(count))
`;
    const counts = [1, 2, 3, 4, 5, 6, 7, 8];
    const [result] = runPython([
      {
        code: python,
        value: `[[by_number(${JSON.stringify(FILES)}, n), by_time(${JSON.stringify(FILES)}, n)] for n in ${JSON.stringify(counts)}]`,
      },
    ]);
    const mine = counts.map((n) => SPLITS.map((s) => sums(s, n)));
    expect(result.value).toMatchObject({ ok: true, json: mine });
    for (const n of counts) expect(wait(shards(n, "by time"))).toBe(SETUP + sums("by time", n).at(-1)!);
  });
});

describe("the resolver", () => {
  it("ends with the set that trying them all in Python finds first, or with none when there is none", async () => {
    const wanted = PROJECT_NAMES.map((name) => PROJECTS[name]);
    const [ran] = await runPython([
      opsJob("", `[resolutions(${JSON.stringify(INDEX)}, w) for w in ${JSON.stringify(wanted)}]`),
    ]);
    const all = ran.value.ok ? (ran.value.json as Record<string, string>[][]) : [];
    expect(all).toHaveLength(PROJECT_NAMES.length);
    for (const [i, name] of PROJECT_NAMES.entries()) expect(resolve(name).found, name).toEqual(all[i][0] ?? null);
    // The three projects show the three ways it can go: straight, by going back, and in vain.
    expect(all.map((sets) => sets.length > 0)).toEqual([true, true, false]);
    const back = (name: (typeof PROJECT_NAMES)[number]) =>
      resolve(name).moves.filter((m) => m.says.includes("Take back")).length;
    expect(PROJECT_NAMES.map((n) => back(n) > 0)).toEqual([false, true, true]);
  });

  it("compares versions as pip does, and lists them newest first", async () => {
    const pairs = Object.keys(INDEX).flatMap((name) =>
      versionsOf(name).flatMap((v) => ["", ">=2", "<2", ">=2.1", ">=1.9", ">=1.10", "<1.10"].map((r) => [v, r])),
    );
    const [ran] = await runPython([opsJob("", `[fits(v, r) for v, r in ${JSON.stringify(pairs)}]`)]);
    expect(ran.value).toEqual({ ok: true, json: pairs.map(([v, r]) => fits(v, r)) });
    for (const name of Object.keys(INDEX)) {
      const versions = versionsOf(name);
      for (const [i, v] of versions.slice(1).entries()) expect(fits(versions[i], `>=${v}`)).toBe(true);
    }
  });
});
