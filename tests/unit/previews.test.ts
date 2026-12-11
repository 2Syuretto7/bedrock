/**
 * The preview database sweep (lib/previews/, app/api/cron/previews,
 * scripts/sweep-previews.mjs): it deletes the Neon branches of closed pull
 * requests' previews, keeps open ones, never touches main or a backup, and
 * listens only to Bedrock's own workflow.
 */
import { generateKeyPairSync, sign } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  ACTIONS_ISSUER,
  checkActionsToken,
  EXPECTED,
  type Jwks,
  REPOSITORY_ID,
  SWEEP_AUDIENCE,
} from "@/lib/previews/actions-token";
import { type NeonBranch, planSweep, sweepPreviews, UNCLAIMED_GRACE_MS } from "@/lib/previews/sweep";
import { headsOf } from "@/scripts/sweep-previews.mjs";

const NOW = Date.parse("2026-12-11T17:00:00Z");
const hoursAgo = (hours: number) => new Date(NOW - hours * 3600_000).toISOString();

const BRANCHES: NeonBranch[] = [
  { id: "br-main", name: "main", created_at: hoursAgo(240), default: true, primary: true },
  { id: "br-backup", name: "backup/before-progress-reset-2026-12-04", created_at: hoursAgo(170) },
  { id: "br-open", name: "preview/claude/open-one", created_at: hoursAgo(30) },
  { id: "br-merged", name: "preview/claude/merged-one", created_at: hoursAgo(5) },
  { id: "br-orphan", name: "preview/claude/no-pull-request", created_at: hoursAgo(7) },
  { id: "br-fresh", name: "preview/claude/just-pushed", created_at: hoursAgo(0.2) },
  { id: "br-guarded", name: "preview/claude/protected", created_at: hoursAgo(50), protected: true },
];

const HEADS = { open: ["claude/open-one"], closed: ["claude/merged-one", "main", "claude/protected"] };

describe("planning the sweep", () => {
  it("deletes closed pull requests' previews and old previews with none, and keeps the rest", () => {
    const plan = planSweep(BRANCHES, HEADS, NOW);
    expect(plan.remove.map((b) => b.name)).toEqual(["preview/claude/merged-one", "preview/claude/no-pull-request"]);
    expect(plan.keep.map((b) => b.name)).toEqual(["preview/claude/open-one", "preview/claude/just-pushed"]);
  });

  it("never deletes main, a backup or a protected branch, whatever the pull requests say", () => {
    const everythingClosed = {
      open: [],
      closed: BRANCHES.flatMap((b) => [b.name, b.name.replace(/^preview\//, "")]),
    };
    const removed = planSweep(BRANCHES, everythingClosed, NOW + 1000 * UNCLAIMED_GRACE_MS).remove.map((b) => b.id);
    expect(removed).not.toContain("br-main");
    expect(removed).not.toContain("br-backup");
    expect(removed).not.toContain("br-guarded");
    expect(planSweep([{ id: "x", name: "preview/", created_at: hoursAgo(99) }], everythingClosed, NOW).remove).toEqual(
      [],
    );
  });

  it("keeps a reused branch's preview while its new pull request is open", () => {
    const plan = planSweep(BRANCHES, { open: ["claude/merged-one"], closed: ["claude/merged-one"] }, NOW);
    expect(plan.keep.map((b) => b.name)).toContain("preview/claude/merged-one");
  });
});

describe("running the sweep against Neon", () => {
  function neon(deleteStatus: (id: string) => number) {
    const calls: string[] = [];
    const fake = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      calls.push(`${method} ${url.replace("https://console.neon.tech/api/v2", "")}`);
      expect(new Headers(init?.headers).get("authorization")).toBe("Bearer test-key");
      if (method === "GET") return Response.json({ branches: BRANCHES });
      const id = url.split("/").pop() ?? "";
      return new Response(null, { status: deleteStatus(id) });
    }) as typeof fetch;
    return { calls, access: { apiKey: "test-key", projectId: "proj-1", fetch: fake } };
  }

  it("deletes each stale preview once and reports by name", async () => {
    const { calls, access } = neon(() => 200);
    const report = await sweepPreviews(access, HEADS, { now: NOW });
    expect(calls).toEqual([
      "GET /projects/proj-1/branches?limit=100",
      "DELETE /projects/proj-1/branches/br-merged",
      "DELETE /projects/proj-1/branches/br-orphan",
    ]);
    expect(report.deleted).toEqual(["preview/claude/merged-one", "preview/claude/no-pull-request"]);
    expect(report.failed).toEqual([]);
  });

  it("deletes nothing on a dry run", async () => {
    const { calls, access } = neon(() => 200);
    const report = await sweepPreviews(access, HEADS, { now: NOW, dryRun: true });
    expect(calls.filter((c) => c.startsWith("DELETE"))).toEqual([]);
    expect(report.deleted).toHaveLength(2);
  });

  it("counts a branch already gone as deleted and reports one Neon refused", async () => {
    const { access } = neon((id) => (id === "br-merged" ? 404 : 409));
    const report = await sweepPreviews(access, HEADS, { now: NOW });
    expect(report.deleted).toEqual(["preview/claude/merged-one"]);
    expect(report.failed).toEqual([{ name: "preview/claude/no-pull-request", status: 409 }]);
  });

  it("names only the status when Neon refuses to list, never the key", async () => {
    const access = {
      apiKey: "test-key",
      projectId: "proj-1",
      fetch: (async () => new Response("denied test-key", { status: 401 })) as typeof fetch,
    };
    const failure = sweepPreviews(access, HEADS, { now: NOW });
    await expect(failure).rejects.toThrow("status 401");
    await expect(failure).rejects.not.toThrow("test-key");
  });
});

describe("the workflow's list of pull requests", () => {
  const pull = (ref: string, state: string, repo = "2Syuretto7/bedrock") => ({
    number: 1,
    state,
    head: { ref, repo: repo ? { full_name: repo } : null },
  });

  it("splits open from closed, leaves out forks, and keeps a reused branch open", () => {
    const heads = headsOf(
      [
        pull("claude/a", "open"),
        pull("claude/b", "closed"),
        pull("claude/a", "closed"),
        pull("fork-branch", "closed", "someone/bedrock"),
        { number: 9, state: "closed", head: { ref: "gone", repo: null } },
      ],
      "2syuretto7/bedrock",
    );
    expect(heads).toEqual({ open: ["claude/a"], closed: ["claude/b"] });
  });
});

describe("the GitHub Actions token", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const other = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwks: Jwks = { keys: [{ ...publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" }] };
  const nowSeconds = Math.floor(NOW / 1000);

  const good = {
    iss: ACTIONS_ISSUER,
    aud: SWEEP_AUDIENCE,
    exp: nowSeconds + 300,
    nbf: nowSeconds - 10,
    iat: nowSeconds - 10,
    repository: "2Syuretto7/bedrock",
    repository_id: REPOSITORY_ID,
    workflow_ref: "2Syuretto7/bedrock/.github/workflows/previews.yml@refs/heads/main",
    event_name: "push",
  };

  function token(claims: Record<string, unknown>, { kid = "k1", key = privateKey, alg = "RS256" } = {}) {
    const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const head = part({ alg, kid, typ: "JWT" });
    const body = part(claims);
    const signature = sign("RSA-SHA256", Buffer.from(`${head}.${body}`), key).toString("base64url");
    return `${head}.${body}.${signature}`;
  }

  const check = (t: string) => checkActionsToken(t, jwks, EXPECTED, nowSeconds);

  it("accepts a token from this repository's preview workflow", () => {
    expect(check(token(good)).ok).toBe(true);
    expect(check(token({ ...good, aud: ["other", SWEEP_AUDIENCE] })).ok).toBe(true);
  });

  it.each([
    ["another repository", { repository_id: "1" }, "wrong repository"],
    [
      "another workflow",
      { workflow_ref: "2Syuretto7/bedrock/.github/workflows/ci.yml@refs/heads/main" },
      "wrong workflow",
    ],
    ["another audience", { aud: "sts.amazonaws.com" }, "wrong audience"],
    ["another issuer", { iss: "https://example.com" }, "wrong issuer"],
    ["an expired token", { exp: nowSeconds - 120 }, "expired"],
    ["a token not yet valid", { nbf: nowSeconds + 600 }, "not yet valid"],
  ])("refuses %s", (_, change, reason) => {
    expect(check(token({ ...good, ...change }))).toEqual({ ok: false, reason });
  });

  it("refuses a token signed by any other key, or tampered with", () => {
    expect(check(token(good, { key: other.privateKey }))).toEqual({ ok: false, reason: "bad signature" });
    expect(check(token(good, { kid: "k2" }))).toEqual({ ok: false, reason: "unknown signing key" });
    expect(check(token(good, { alg: "none" }))).toEqual({ ok: false, reason: "wrong algorithm" });
    const [head, , signature] = token(good).split(".");
    const forged = Buffer.from(JSON.stringify({ ...good, repository_id: "1" })).toString("base64url");
    expect(check(`${head}.${forged}.${signature}`)).toEqual({ ok: false, reason: "bad signature" });
    expect(check("not-a-token")).toEqual({ ok: false, reason: "not a token" });
  });
});
