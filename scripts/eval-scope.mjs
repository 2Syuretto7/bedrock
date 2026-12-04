#!/usr/bin/env node
/**
 * Decides what an eval that calls the real API must check on this change,
 * for CI, as in Axiom. `node scripts/eval-scope.mjs grader` or `... tutor`.
 *
 * Grader eval:
 * - a change to the grader, its rubric, its prompts, its model route or the
 *   eval itself re-grades every anchor;
 * - a change to a lesson's written questions (content/lessons/<id>/questions.ts
 *   with a proof in it) or to a capstone (content/capstones/<id>.ts with a
 *   written part) re-grades the anchors there;
 * - anything else needs no eval.
 *
 * Tutor evals (red-team and intent):
 * - any change to the tutor, its prompts and guard, its model route or the
 *   evals themselves runs both in full;
 * - anything else needs no eval.
 *
 * Writes `run` and `items` to GITHUB_OUTPUT. When an eval is needed but the
 * ANTHROPIC_API_KEY repository secret is missing, it says so plainly and
 * fails, unlike Axiom, which only warns: the merge gate
 * (scripts/merge-gate.mjs) reads this job, and a change the eval has not
 * checked must not merge.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const SHARED = [
  /^lib\/ai\/(call|models|pricing)\.ts$/,
  /^vitest\.eval\.config\.mts$/,
  /^tests\/eval\/support\.ts$/,
  /^scripts\/eval-scope\.mjs$/,
];
const WATCHED = {
  grader: [
    /^lib\/assess\/grade\.ts$/,
    /^engine\/assess\/rubric\.ts$/,
    /^lib\/capstone\/grade\.ts$/,
    /^tests\/eval\/grader\./,
    ...SHARED,
  ],
  tutor: [/^lib\/tutor\//, /^tests\/eval\/tutor-/, ...SHARED],
};

/** Files changed since the base, or null when there is no usable base. */
export function changedSince(base) {
  if (!base || /^0+$/.test(base)) return null;
  try {
    return execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  } catch {
    return null;
  }
}

/**
 * What the eval must check for these changed files: everything, some items,
 * or nothing. `read` gives a file's text, so tests can pass their own.
 */
export function scope(which, changed, read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : null)) {
  // No usable base (a new branch, say): check everything.
  if (changed === null) return { needed: true, all: true, items: [] };
  const all = changed.some((f) => WATCHED[which].some((re) => re.test(f)));
  if (all || which === "tutor") return { needed: all, all, items: [] };
  const items = [];
  for (const f of changed) {
    const text = read(f);
    if (text === null) continue;
    const lesson = /^content\/lessons\/([a-z0-9-]+)\/questions\.ts$/.exec(f);
    if (lesson && /\bproof\(/.test(text)) items.push(`lesson:${lesson[1]}`);
    const capstone = /^content\/capstones\/([a-z0-9-]+)\.ts$/.exec(f);
    if (capstone && capstone[1] !== "types" && capstone[1] !== "index" && /\brubric\b/.test(text))
      items.push(`capstone:${capstone[1]}`);
  }
  return { needed: items.length > 0, all: false, items };
}

function main() {
  const which = process.argv[2];
  if (which !== "grader" && which !== "tutor") {
    console.error("Usage: node scripts/eval-scope.mjs grader|tutor");
    process.exit(2);
  }
  const hasKey = process.env.HAS_KEY === "true";
  const s = scope(which, changedSince(process.env.BASE_SHA));
  const title = which === "grader" ? "Grader eval" : "Tutor evals";
  console.log(
    !s.needed
      ? `${title}: nothing to check`
      : which === "tutor"
        ? `${title}: the red-team and intent sets (the tutor changed)`
        : s.all
          ? `${title}: every anchor (the grader changed)`
          : `${title}: the anchors in ${s.items.join(", ")}`,
  );
  const out = process.env.GITHUB_OUTPUT;
  if (out) appendFileSync(out, `run=${s.needed && hasKey}\nitems=${s.items.join(",")}\n`);
  if (s.needed && !hasKey) {
    console.log(
      `::error title=${title} not run::This change needs the ${which} eval, but the ANTHROPIC_API_KEY repository secret is not set, so it cannot run. Add the secret under Settings, Secrets and variables, Actions, then run this job again. Do not merge until the eval has passed.`,
    );
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
