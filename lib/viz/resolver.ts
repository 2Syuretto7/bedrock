/**
 * A resolver looking for one version of each package that suits everybody,
 * for the lesson on reproducible environments: it takes the newest that is
 * allowed, and goes back when a package has none left.
 * tests/unit/viz-ops.test.ts finds the same sets in Python, by trying them
 * all with the library that pip compares versions with.
 */

/** Each package's versions, newest first, and what each asks for. */
export const INDEX: Record<string, Record<string, Record<string, string>>> = {
  trainer: { "2.0": { arrays: ">=2" }, "1.1": { arrays: "<2" }, "1.0": { arrays: "<2" } },
  tokens: { "3.1": { arrays: ">=2.1" }, "3.0": { arrays: ">=1.9" } },
  arrays: { "2.1": {}, "2.0": {}, "1.10": {}, "1.9": {} },
};
export const versionsOf = (name: string) =>
  // Newest first; the order of an object's keys is that in which they were written.
  Object.keys(INDEX[name]);

/** What a project may ask for: a range for each package it names, or none. */
export const PROJECTS = {
  "trainer, tokens": { trainer: "", tokens: "" },
  "trainer<2, tokens": { trainer: "<2", tokens: "" },
  "trainer<2, tokens>=3.1": { trainer: "<2", tokens: ">=3.1" },
} satisfies Record<string, Record<string, string>>;
export type Project = keyof typeof PROJECTS;
export const PROJECT_NAMES = Object.keys(PROJECTS) as Project[];

const compare = (a: string, b: string) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < Math.max(x.length, y.length); i++)
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};

/** Whether a version is in a range such as ">=2" or "<2", compared number by number. */
export function fits(version: string, range: string): boolean {
  if (range === "") return true;
  const [, sign, bound] = /^(>=|<)(.+)$/.exec(range)!;
  const order = compare(version, bound);
  return sign === ">=" ? order >= 0 : order < 0;
}

/** Who asks for what of a package: the project, or a version that has been chosen. */
type Ask = { who: string; range: string };
export type Move = {
  says: string;
  chosen: Record<string, string>;
  /** Versions taken back since the choices below them were made. */
  tried: { name: string; version: string }[];
};

/** Every ask for a package, given what has been chosen. */
export const asks = (project: Project, chosen: Record<string, string>, name: string): Ask[] => {
  const wanted: Record<string, string> = PROJECTS[project];
  return [
    ...(name in wanted ? [{ who: "the project", range: wanted[name] }] : []),
    ...Object.entries(chosen).flatMap(([who, version]) =>
      name in INDEX[who][version] ? [{ who: `${who} ${version}`, range: INDEX[who][version][name] }] : [],
    ),
  ];
};

const said = (list: Ask[]) =>
  list
    .filter((a) => a.range !== "")
    .map((a) => `${a.range} for ${a.who}`)
    .join(" and ");

/** The resolver's moves, and the set it ends with, or null when none suits. */
export function resolve(project: Project): { moves: Move[]; found: Record<string, string> | null } {
  const moves: Move[] = [];
  const search = (
    chosen: Record<string, string>,
    order: string[],
    tried: Move["tried"],
  ): Record<string, string> | null => {
    const name = order.find((n) => !(n in chosen));
    if (!name) {
      moves.push({
        says: "Every package has a version, and every range is kept. This set goes into the lockfile.",
        chosen,
        tried,
      });
      return chosen;
    }
    const asked = asks(project, chosen, name);
    const gone: Move["tried"] = [];
    for (const version of versionsOf(name)) {
      if (!asked.every((a) => fits(version, a.range))) continue;
      const needs = Object.entries(INDEX[name][version]);
      const now = { ...chosen, [name]: version };
      moves.push({
        says: `Take ${name} ${version}, the newest ${gone.length ? "that is left" : "that is allowed"}. ${
          needs.length ? `It asks for ${needs.map(([n, r]) => n + r).join(" and ")}.` : "It asks for nothing."
        }`,
        chosen: now,
        tried: [...tried, ...gone],
      });
      const found = search(
        now,
        [...order, ...needs.map(([n]) => n).filter((n) => !order.includes(n))],
        [...tried, ...gone],
      );
      if (found) return found;
      gone.push({ name, version });
    }
    const last = Object.entries(chosen).at(-1);
    moves.push({
      says: `${
        gone.length ? `No other version of ${name} is allowed` : `No version of ${name} is allowed`
      }: it must be ${said(asked)}. ${last ? `Take back ${last[0]} ${last[1]}.` : "Nothing is left to take back, so no set suits everybody."}`,
      chosen,
      tried: [...tried, ...gone],
    });
    return null;
  };
  return { found: search({}, Object.keys(PROJECTS[project]), []), moves };
}

export type State = "chosen" | "tried" | "ruled out" | "open";

/** What each version of a package is at a move. */
export function stateOf(project: Project, move: Move, name: string, version: string): State {
  if (move.chosen[name] === version) return "chosen";
  if (move.tried.some((t) => t.name === name && t.version === version)) return "tried";
  return asks(project, move.chosen, name).every((a) => fits(version, a.range)) ? "open" : "ruled out";
}
