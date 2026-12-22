import { readFileSync } from "node:fs";
import type { Project } from "@playwright/test";
import { describe, expect, it } from "vitest";
import { BANKS } from "@/content/bank";
import { decide } from "@/scripts/already-tested.mjs";
import { forPart } from "@/tests/e2e/support/parts";
import { bankPart } from "./support/bank-part";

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

describe("the question bank split between CI machines", () => {
  const ids = (part?: string) => bankPart(BANKS, { part }).map((template) => template.id);

  it("checks every question once between the parts the workflow runs, and all of them when no part is given", () => {
    const parts = [...readFileSync(".github/workflows/ci.yml", "utf8").matchAll(/bank: (\d+\/\d+)/g)].map((m) => m[1]);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts).toEqual(parts.map((_, index) => `${index + 1}/${parts.length}`));
    const all = Object.values(BANKS).flatMap((bank) => bank.map((template) => template.id));
    expect(ids()).toEqual(all);
    expect(parts.flatMap(ids).sort()).toEqual(all.sort());
  });

  it("refuses a part that is not one", () => {
    for (const part of ["3/2", "0/2", "half"]) expect(() => ids(part)).toThrow(/BANK_PART/);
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
    const rerunFailed = [
      ...passed,
      { name: "Build and end-to-end", id: 3, status: "completed", conclusion: "failure" },
    ];
    expect(decide({ sha: "main1", tree: "t", pulls, treeOf: () => "t", checksOf: () => rerunFailed }).skip).toBe(false);
    expect(decide({ sha: "main1", tree: "t", pulls, treeOf: () => "t", checksOf: () => passed.slice(0, 1) }).skip).toBe(
      false,
    );
  });

  it("runs for a commit no pull request merged", () => {
    expect(decide({ sha: "direct", tree: "t", pulls, treeOf: () => "t", checksOf: () => passed }).skip).toBe(false);
  });
});
