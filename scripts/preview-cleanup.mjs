#!/usr/bin/env node
/**
 * Removes the Vercel previews of branches whose pull request has closed, so
 * Neon deletes their database branches too, and the free plan's ten branches
 * never fill up.
 *
 * Neon's Vercel integration gives each previewed Git branch a database
 * branch of its own, and deletes it once the last Vercel deployment of that
 * Git branch is deleted. Run by .github/workflows/preview-cleanup.yml when a
 * pull request closes, and every few hours to catch anything missed.
 *
 * Never touches production, main, a branch with an open pull request, or a
 * preview less than an hour old (its pull request may be about to open).
 * Prints branch names and counts only, never the token.
 *
 * Usage: node scripts/preview-cleanup.mjs [--dry-run]
 * Needs VERCEL_TOKEN (Vercel account settings, Tokens) and GH_TOKEN.
 */

export const VERCEL_PROJECT = "prj_kcGvVfivenvZ70dUoa9d9nhePSFi";
export const VERCEL_TEAM = "team_1oua6WMk7qQycLgGtjAeL4Bn";
export const GRACE_MS = 60 * 60 * 1000;

/**
 * The previews to remove.
 *
 * @param {{ uid?: string, id?: string, created: number, target?: string | null, meta?: { githubCommitRef?: string } }[]} deployments
 * @param {object} options
 * @param {Set<string>} options.openBranches Head branches of open pull requests.
 * @param {string} [options.closedBranch] The branch whose pull request just closed.
 * @param {number} options.now
 * @returns {typeof deployments}
 */
export function stalePreviews(deployments, { openBranches, closedBranch, now }) {
  return deployments.filter((deployment) => {
    const branch = deployment.meta?.githubCommitRef;
    if (!branch || branch === "main") return false;
    if (deployment.target === "production") return false;
    if (openBranches.has(branch)) return false;
    return branch === closedBranch || now - deployment.created > GRACE_MS;
  });
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const token = process.env.VERCEL_TOKEN;
  const repo = process.env.GITHUB_REPOSITORY;
  if (!token) {
    console.log("::warning::VERCEL_TOKEN is not set, so no previews were removed. Add it as a repository secret.");
    return;
  }
  if (!repo) throw new Error("GITHUB_REPOSITORY is not set.");

  const github = async (path) => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${process.env.GH_TOKEN}`,
        "x-github-api-version": "2022-11-28",
      },
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    return response.json();
  };
  const vercel = async (path, init = {}) => {
    const response = await fetch(`https://api.vercel.com${path}`, {
      ...init,
      headers: { authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error(`Vercel answered ${response.status} for ${path.split("?")[0].replace(/dpl_\w+/, "a deployment")}`);
    return response.json();
  };

  const openBranches = new Set();
  for (let page = 1; ; page++) {
    const pulls = await github(`pulls?state=open&per_page=100&page=${page}`);
    for (const pull of pulls) openBranches.add(pull.head.ref);
    if (pulls.length < 100) break;
  }

  const deployments = [];
  let until;
  for (;;) {
    const query = new URLSearchParams({ projectId: VERCEL_PROJECT, teamId: VERCEL_TEAM, target: "preview", limit: "100" });
    if (until) query.set("until", String(until));
    const { deployments: batch, pagination } = await vercel(`/v6/deployments?${query}`);
    deployments.push(...batch);
    if (!pagination?.next || batch.length === 0) break;
    until = pagination.next;
  }

  const stale = stalePreviews(deployments, {
    openBranches,
    closedBranch: process.env.CLOSED_BRANCH || undefined,
    now: Date.now(),
  });
  const branches = [...new Set(stale.map((d) => d.meta.githubCommitRef))].sort();
  console.log(`${deployments.length} previews; ${openBranches.size} open pull requests.`);
  if (stale.length === 0) {
    console.log("Nothing to remove.");
    return;
  }
  console.log(`${dryRun ? "Would remove" : "Removing"} ${stale.length} previews of ${branches.length} closed branches: ${branches.join(", ")}`);
  if (dryRun) return;

  let failed = 0;
  for (const deployment of stale) {
    try {
      await vercel(`/v13/deployments/${deployment.uid ?? deployment.id}?teamId=${VERCEL_TEAM}`, { method: "DELETE" });
    } catch (error) {
      failed += 1;
      console.log(`::warning::${error instanceof Error ? error.message : "A removal failed"}`);
    }
  }
  console.log(`Removed ${stale.length - failed} previews. Neon deletes each branch's database once its last preview is gone.`);
  if (failed) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Preview cleanup failed.");
    process.exit(1);
  });
}
