/**
 * Asks Bedrock's production deployment to delete the Neon branches of
 * previews whose pull requests have closed (app/api/cron/previews/route.ts).
 * Run by .github/workflows/previews.yml, which gives it GH_TOKEN and the
 * right to ask GitHub for an OpenID Connect token.
 *
 *   node scripts/sweep-previews.mjs [--dry]
 *
 * Prints branch names only: nothing it handles is a secret, and the token it
 * sends is never printed.
 */

const AUDIENCE = "bedrock-preview-sweep";
const BEDROCK = process.env.BEDROCK_URL ?? "https://bedrock.arnavraja.in";

/**
 * The head branches of a repository's pull requests, open and recently closed.
 * Only branches in the repository itself count: a fork's branch has no preview here.
 *
 * @param {{ number: number, state: string, head: { ref: string, repo: { full_name: string } | null } }[]} pulls
 * @param {string} repository
 */
export function headsOf(pulls, repository) {
  const own = pulls.filter((pull) => pull.head.repo?.full_name?.toLowerCase() === repository.toLowerCase());
  const open = [...new Set(own.filter((pull) => pull.state === "open").map((pull) => pull.head.ref))];
  const closed = [
    ...new Set(
      own.filter((pull) => pull.state !== "open" && !open.includes(pull.head.ref)).map((pull) => pull.head.ref),
    ),
  ];
  return { open, closed };
}

async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Authorization: `Bearer ${process.env.GH_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}.`);
  return response.json();
}

async function pulls(repository) {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await github(`/repos/${repository}/pulls?state=open&per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  // The most recently closed hundred cover every preview the integration could still hold.
  all.push(...(await github(`/repos/${repository}/pulls?state=closed&sort=updated&direction=desc&per_page=100`)));
  return all;
}

async function actionsToken() {
  const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const bearer = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!url || !bearer) throw new Error("No GitHub Actions token: the job needs `id-token: write`.");
  const response = await fetch(`${url}&audience=${AUDIENCE}`, { headers: { Authorization: `bearer ${bearer}` } });
  if (!response.ok) throw new Error(`GitHub would not give a token (status ${response.status}).`);
  return (await response.json()).value;
}

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository) throw new Error("GITHUB_REPOSITORY is not set.");
  const heads = headsOf(await pulls(repository), repository);
  console.log(`Open pull requests' branches: ${heads.open.join(", ") || "none"}`);

  const dry = process.argv.includes("--dry") ? "?dry=1" : "";
  const response = await fetch(`${BEDROCK}/api/cron/previews${dry}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await actionsToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(heads),
  });
  const text = await response.text();
  let report;
  try {
    report = JSON.parse(text);
  } catch {
    report = { error: text.slice(0, 200) };
  }
  if (response.status === 503 && /not set up/.test(report.error ?? "")) {
    console.log(`::warning::${report.error}`);
    return;
  }
  if (!response.ok) throw new Error(`Bedrock answered ${response.status}: ${report.error ?? "no reason given"}`);
  const verb = report.dryRun ? "Would delete" : "Deleted";
  console.log(`${verb}: ${report.deleted.join(", ") || "nothing"}`);
  for (const kept of report.kept) console.log(`Kept ${kept.name}: ${kept.reason}`);
  if (report.failed.length) {
    throw new Error(`Could not delete ${report.failed.map((f) => `${f.name} (status ${f.status})`).join(", ")}.`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
