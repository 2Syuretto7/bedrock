/**
 * Deletes the Neon database branches of previews nobody needs any more.
 *
 * Vercel's Neon integration gives every Git branch with a preview its own
 * database branch, named `preview/<git branch>`, and deletes it only when
 * Vercel deletes the branch's last deployment, which can take months. Neon's
 * plan allows ten branches, so previews of merged pull requests used to fill
 * the project until new previews failed with "Resource provisioning failed".
 *
 * The workflow `.github/workflows/previews.yml` tells the sweep which pull
 * requests are open and which have closed. A preview branch whose pull
 * request is open is kept; one whose pull request has closed is deleted; one
 * with no pull request at all is deleted once it is old enough that its pull
 * request would have been opened by now. Only `preview/` branches are ever
 * considered: main, the backups and anything Neon marks as default, primary
 * or protected are never touched.
 */

export const PREVIEW_PREFIX = "preview/";

/** A preview with no pull request yet is left this long, so a pull request can be opened for it. */
export const UNCLAIMED_GRACE_MS = 6 * 60 * 60 * 1000;

const NEON_API = "https://console.neon.tech/api/v2";

export type NeonBranch = {
  id: string;
  name: string;
  created_at: string;
  default?: boolean;
  primary?: boolean;
  protected?: boolean;
};

export type PullRequestHeads = {
  /** Head branches of the open pull requests. */
  open: readonly string[];
  /** Head branches of recently closed or merged pull requests. */
  closed: readonly string[];
};

export type Planned = { id: string; name: string; reason: string };

export type SweepPlan = { remove: Planned[]; keep: Planned[] };

export type SweepReport = {
  dryRun: boolean;
  deleted: string[];
  kept: { name: string; reason: string }[];
  failed: { name: string; status: number }[];
};

/** Whether the sweep may ever delete this branch, whatever the pull requests say. */
export function isPreview(branch: NeonBranch): boolean {
  return (
    branch.name.startsWith(PREVIEW_PREFIX) &&
    branch.name.length > PREVIEW_PREFIX.length &&
    !branch.default &&
    !branch.primary &&
    !branch.protected
  );
}

/** Which preview branches to delete and which to keep. Other branches appear in neither list. */
export function planSweep(branches: readonly NeonBranch[], heads: PullRequestHeads, now: number): SweepPlan {
  const open = new Set(heads.open);
  const closed = new Set(heads.closed);
  const plan: SweepPlan = { remove: [], keep: [] };
  for (const branch of branches) {
    if (!isPreview(branch)) continue;
    const gitBranch = branch.name.slice(PREVIEW_PREFIX.length);
    const entry = (reason: string) => ({ id: branch.id, name: branch.name, reason });
    if (open.has(gitBranch)) {
      plan.keep.push(entry("its pull request is open"));
    } else if (closed.has(gitBranch)) {
      plan.remove.push(entry("its pull request has closed"));
    } else {
      const age = now - Date.parse(branch.created_at);
      if (Number.isFinite(age) && age >= UNCLAIMED_GRACE_MS) {
        plan.remove.push(entry("it has had no pull request for six hours"));
      } else {
        plan.keep.push(entry("it is new and may still get a pull request"));
      }
    }
  }
  return plan;
}

type Fetch = typeof fetch;

export type NeonAccess = { apiKey: string; projectId: string; fetch?: Fetch };

function neonRequest(access: NeonAccess, path: string, method = "GET") {
  const run = access.fetch ?? fetch;
  return run(`${NEON_API}/projects/${encodeURIComponent(access.projectId)}${path}`, {
    method,
    headers: { Authorization: `Bearer ${access.apiKey}`, Accept: "application/json" },
    cache: "no-store",
  });
}

/** Every branch of the project. Throws with the status alone, never the key or a response body. */
export async function listBranches(access: NeonAccess): Promise<NeonBranch[]> {
  const branches: NeonBranch[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 20; page++) {
    const query = cursor ? `?limit=100&cursor=${encodeURIComponent(cursor)}` : "?limit=100";
    const response = await neonRequest(access, `/branches${query}`);
    if (!response.ok) throw new Error(`Neon would not list the branches (status ${response.status}).`);
    const body = (await response.json()) as { branches?: NeonBranch[]; pagination?: { next?: string } };
    const found = body.branches ?? [];
    branches.push(...found);
    cursor = body.pagination?.next;
    if (!cursor || found.length === 0) break;
  }
  return branches;
}

/** Lists the branches, deletes the stale previews one by one, and says what it did. */
export async function sweepPreviews(
  access: NeonAccess,
  heads: PullRequestHeads,
  { now = Date.now(), dryRun = false }: { now?: number; dryRun?: boolean } = {},
): Promise<SweepReport> {
  const plan = planSweep(await listBranches(access), heads, now);
  const report: SweepReport = {
    dryRun,
    deleted: [],
    kept: plan.keep.map(({ name, reason }) => ({ name, reason })),
    failed: [],
  };
  for (const branch of plan.remove) {
    if (dryRun) {
      report.deleted.push(branch.name);
      continue;
    }
    const response = await neonRequest(access, `/branches/${encodeURIComponent(branch.id)}`, "DELETE");
    // Gone already, say because Vercel removed it first, is as good as deleted.
    if (response.ok || response.status === 404) report.deleted.push(branch.name);
    else report.failed.push({ name: branch.name, status: response.status });
  }
  return report;
}
