import type { Project } from "@playwright/test";
import { describe, expect, it } from "vitest";
import { decide } from "@/scripts/already-tested.mjs";
import { GRACE_MS, stalePreviews } from "@/scripts/preview-cleanup.mjs";
import { forPart } from "@/tests/e2e/support/parts";

/** The project chain as playwright.config.ts has it, with a later project after the capstone. */
const PROJECTS: Project[] = [
  { name: "setup" },
  { name: "fresh", dependencies: ["setup"] },
  { name: "mobile", dependencies: ["fresh"] },
  { name: "tablet", dependencies: ["fresh"] },
  { name: "desktop", dependencies: ["fresh"] },
  { name: "capstone", dependencies: ["mobile", "tablet", "desktop"] },
  { name: "journey", dependencies: ["capstone"] },
  { name: "final", dependencies: ["journey"] },
];
const chain = (projects: Project[]) => projects.map((p) => `${p.name} <- ${(p.dependencies ?? []).join(",")}`);

describe("the end-to-end run split between CI machines", () => {
  it("runs every project in order when no part is given, as locally", () => {
    expect(forPart(PROJECTS, undefined)).toBe(PROJECTS);
  });

  it("gives the pages part the claim, the new learner and the three sizes", () => {
    expect(chain(forPart(PROJECTS, "pages"))).toEqual([
      "setup <- ",
      "fresh <- setup",
      "mobile <- fresh",
      "tablet <- fresh",
      "desktop <- fresh",
    ]);
  });

  it("gives the account part the claim and everything after the sizes, still in order", () => {
    expect(chain(forPart(PROJECTS, "account"))).toEqual([
      "setup <- ",
      "capstone <- setup",
      "journey <- capstone",
      "final <- journey",
    ]);
  });

  it("refuses a part it does not know", () => {
    expect(() => forPart(PROJECTS, "everything")).toThrow(/E2E_PART/);
  });
});

describe("skipping CI on main for code already tested", () => {
  const passed = [
    { name: "Lint, types and unit tests", id: 1, status: "completed", conclusion: "success" },
    { name: "Build and end-to-end", id: 2, status: "completed", conclusion: "success" },
  ];
  const pulls = [{ number: 7, merge_commit_sha: "main1", head: { sha: "head1" } }];

  it("skips when the merged code is exactly the branch's last commit, which passed", () => {
    const result = decide({ sha: "main1", tree: "t", pulls, treeOf: () => "t", checksOf: () => passed });
    expect(result.skip).toBe(true);
  });

  it("runs when main had moved on, so the merge made code nobody tested", () => {
    const result = decide({ sha: "main1", tree: "t", pulls, treeOf: () => "other", checksOf: () => passed });
    expect(result.skip).toBe(false);
  });

  it("runs when a required check did not pass, going by its latest run", () => {
    const rerunFailed = [...passed, { name: "Build and end-to-end", id: 3, status: "completed", conclusion: "failure" }];
    expect(decide({ sha: "main1", tree: "t", pulls, treeOf: () => "t", checksOf: () => rerunFailed }).skip).toBe(false);
    expect(decide({ sha: "main1", tree: "t", pulls, treeOf: () => "t", checksOf: () => passed.slice(0, 1) }).skip).toBe(false);
  });

  it("runs for a commit no pull request merged", () => {
    expect(decide({ sha: "direct", tree: "t", pulls, treeOf: () => "t", checksOf: () => passed }).skip).toBe(false);
  });
});

describe("removing the previews of closed pull requests", () => {
  const now = 10 * GRACE_MS;
  const old = now - 2 * GRACE_MS;
  const preview = (uid: string, branch: string | undefined, created = old, target: string | null = null) => ({
    uid,
    created,
    target,
    meta: branch ? { githubCommitRef: branch } : {},
  });
  const deployments = [
    preview("a", "claude/open"),
    preview("b", "claude/closed"),
    preview("c", "claude/closed"),
    preview("d", "main"),
    preview("e", "claude/closed", old, "production"),
    preview("f", undefined),
    preview("g", "claude/just-pushed", now - 60_000),
    preview("h", "claude/just-closed", now - 60_000),
  ];

  it("removes every preview of a branch with no open pull request, and nothing else", () => {
    const stale = stalePreviews(deployments, { openBranches: new Set(["claude/open"]), closedBranch: "claude/just-closed", now });
    expect(stale.map((d: { uid?: string }) => d.uid)).toEqual(["b", "c", "h"]);
  });

  it("leaves a new preview alone, since its pull request may be about to open", () => {
    const stale = stalePreviews(deployments, { openBranches: new Set(["claude/open"]), now });
    expect(stale.map((d: { uid?: string }) => d.uid)).not.toContain("g");
  });

  it("never removes a branch whose pull request is open, even when told it closed", () => {
    const stale = stalePreviews(deployments, { openBranches: new Set(["claude/open"]), closedBranch: "claude/open", now });
    expect(stale.map((d: { uid?: string }) => d.uid)).not.toContain("a");
  });
});
