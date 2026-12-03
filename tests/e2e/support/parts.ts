import type { Project } from "@playwright/test";

/**
 * CI runs the end-to-end tests on several machines at once, each with a
 * database of its own (.github/workflows/ci.yml), so no machine waits on
 * another's learner.
 *
 * - `pages`: the claim, the new learner and the three screen sizes. CI
 *   divides the screen sizes' tests between machines with `--shard`; every
 *   machine claims Bedrock and meets it as a new learner first, since the
 *   page tests build on that.
 * - `account`: the claim, then everything after the screen sizes in order
 *   (the capstones, and the tests that change the account itself). Each
 *   waits on the nearest project it still has, since the pages it would
 *   have waited for are checked on other machines, against other databases.
 *
 * With no part, every project runs in order on one machine, as locally.
 */
export const PART_PROJECTS = {
  pages: ["setup", "fresh", "mobile", "tablet", "desktop"],
} as const;

export type Part = "pages" | "account";

export function forPart(projects: Project[], part: string | undefined): Project[] {
  if (!part) return projects;
  if (part !== "pages" && part !== "account") {
    throw new Error(`E2E_PART must be "pages" or "account", not "${part}"`);
  }
  const pages = new Set<string>(PART_PROJECTS.pages);
  const keep = (name: string) => name === "setup" || (part === "pages") === pages.has(name);
  const byName = new Map(projects.map((project) => [project.name ?? "", project]));
  // A dependency this part leaves out is replaced by the nearest ones it keeps.
  const nearest = (name: string): string[] =>
    keep(name) ? [name] : (byName.get(name)?.dependencies ?? []).flatMap(nearest);
  return projects
    .filter((project) => keep(project.name ?? ""))
    .map((project) => ({
      ...project,
      dependencies: [...new Set((project.dependencies ?? []).flatMap(nearest))],
    }));
}
