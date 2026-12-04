#!/usr/bin/env node
/**
 * Merge gate: a pull request merges only when every gate is green.
 *
 *   1. The PR is open, not a draft, and mergeable.
 *   2. Every CI check run on the head commit has finished and passed,
 *      including the required jobs below: lint, types and unit tests, the
 *      end-to-end machines, and the grader and tutor evals. An eval the
 *      change needed but that could not run, for want of the
 *      ANTHROPIC_API_KEY secret, is reported on a line of its own.
 *   3. Vercel reports the preview deployment for the head commit as ready.
 *   4. The live preview's /api/health returned ok for the head commit.
 *      The sandbox cannot reach *.vercel.app, so this is checked through
 *      the Vercel connector and passed in with --preview-healthy <sha>.
 *
 * Usage:
 *   node scripts/merge-gate.mjs <pr-number>                       report only
 *   node scripts/merge-gate.mjs <pr-number> --merge --preview-healthy <sha>
 *
 * Requires the gh CLI, authenticated for this repository.
 */
import { execFileSync } from "node:child_process";

const REQUIRED_CHECKS = [
  "Lint, types and unit tests",
  "Build and end-to-end",
  // The real-API evals, as in Axiom: each fails when its eval ran and failed.
  // Without the ANTHROPIC_API_KEY secret an eval a change needs does not run,
  // and the gate says so plainly (scripts/eval-scope.mjs).
  "Grader agrees with the anchored answers",
  "Tutor leaks nothing and reads intent",
];
const EVAL_CHECKS = REQUIRED_CHECKS.slice(2);
const PASSING = new Set(["success", "neutral", "skipped"]);

function gh(path, ...args) {
  const out = execFileSync("gh", ["api", path, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return out.trim() ? JSON.parse(out) : null;
}

function repoSlug() {
  const url = execFileSync("git", ["remote", "get-url", "origin"], {
    encoding: "utf8",
  }).trim();
  const match = url.match(/github\.com[/:]([^/]+)\/([^/.]+)(\.git)?$/);
  if (!match) throw new Error(`Cannot read owner and repo from ${url}`);
  return `${match[1]}/${match[2]}`;
}

function parseArgs(argv) {
  const args = { pr: undefined, merge: false, previewHealthy: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--merge") args.merge = true;
    else if (arg === "--preview-healthy") args.previewHealthy = argv[++i];
    else if (/^\d+$/.test(arg)) args.pr = Number(arg);
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!args.pr) throw new Error("Give the pull request number.");
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = repoSlug();
  const gates = [];
  const gate = (name, pass, detail) => gates.push({ name, pass, detail });

  const pr = gh(`repos/${repo}/pulls/${args.pr}`);
  const sha = pr.head.sha;
  gate("Pull request open and ready", pr.state === "open" && !pr.draft, `${pr.state}${pr.draft ? ", draft" : ""}`);
  gate("Mergeable", pr.mergeable === true && pr.mergeable_state !== "dirty", `${pr.mergeable} (${pr.mergeable_state})`);

  const { check_runs: runs } = gh(`repos/${repo}/commits/${sha}/check-runs?per_page=100`);
  const vercelRuns = runs.filter((run) => /^vercel/i.test(run.name));
  const ciRuns = runs.filter((run) => !/^vercel/i.test(run.name));

  for (const name of REQUIRED_CHECKS) {
    const run = ciRuns.find((candidate) => candidate.name === name);
    gate(
      `CI: ${name}`,
      Boolean(run) && run.status === "completed" && PASSING.has(run.conclusion),
      run ? `${run.status}${run.conclusion ? `, ${run.conclusion}` : ""}` : "missing",
    );
  }
  // An eval the change needed that did not run, for want of the secret: said plainly, every time.
  const notRun = [];
  for (const run of ciRuns.filter((r) => EVAL_CHECKS.includes(r.name))) {
    const notes = gh(`repos/${repo}/check-runs/${run.id}/annotations`) ?? [];
    for (const note of notes) if (/not run/i.test(note.title ?? "")) notRun.push(`${note.title}: ${note.message}`);
  }
  const otherFailures = ciRuns.filter(
    (run) => !REQUIRED_CHECKS.includes(run.name) && (run.status !== "completed" || !PASSING.has(run.conclusion)),
  );
  gate(
    "CI: every other check",
    otherFailures.length === 0,
    otherFailures.length
      ? otherFailures.map((run) => `${run.name} ${run.conclusion ?? run.status}`).join("; ")
      : `${ciRuns.length - REQUIRED_CHECKS.length} other, all passed`,
  );

  const { statuses } = gh(`repos/${repo}/commits/${sha}/status`);
  const vercelStatus = statuses.find((status) => /^vercel/i.test(status.context));
  // "Vercel Preview Comments" passes before the deployment is built, so
  // only a deployment check counts.
  const vercelRunOk = vercelRuns.some(
    (run) => !/comments/i.test(run.name) && run.status === "completed" && run.conclusion === "success",
  );
  gate(
    "Vercel preview deployed",
    vercelStatus?.state === "success" || vercelRunOk,
    vercelStatus
      ? `${vercelStatus.context}: ${vercelStatus.state}`
      : vercelRuns.length
        ? vercelRuns.map((run) => `${run.name}: ${run.conclusion ?? run.status}`).join("; ")
        : "no Vercel status yet",
  );

  const healthy =
    typeof args.previewHealthy === "string" && args.previewHealthy.length >= 7 && sha.startsWith(args.previewHealthy);
  gate(
    "Preview health verified for head commit",
    healthy,
    args.previewHealthy ? `given ${args.previewHealthy}, head ${sha.slice(0, 12)}` : "not given",
  );

  console.log(`PR #${args.pr} at ${sha.slice(0, 12)}: ${pr.title}`);
  for (const { name, pass, detail } of gates) {
    console.log(`${pass ? "PASS" : "WAIT"}  ${name}  (${detail})`);
  }
  for (const line of notRun) console.log(`NOTE  ${line}`);

  const ready = gates.every((g) => g.pass);
  if (!ready) {
    console.log("Not ready to merge.");
    process.exit(1);
  }
  if (!args.merge) {
    console.log("Ready to merge. Re-run with --merge to squash-merge.");
    return;
  }

  const result = gh(
    `repos/${repo}/pulls/${args.pr}/merge`,
    "-X",
    "PUT",
    "-f",
    "merge_method=squash",
    "-f",
    `sha=${sha}`,
    "-f",
    `commit_title=${pr.title} (#${args.pr})`,
  );
  console.log(result.merged ? `Merged as ${result.sha.slice(0, 12)}.` : `Merge refused: ${result.message}`);
  if (!result.merged) process.exit(1);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(2);
}
