/**
 * The same join done in four ways, a step at a time, with the work each step
 * takes: a comparison of two rows, a look-up in an index or a hash table, or
 * a row put into one. `tests/unit/viz-sql.test.ts` checks that each finds
 * the pairs that the database does.
 */

export type Person = { id: number; name: string };
export type Run = { id: number; owner: number };
export const PEOPLE: Person[] = [
  { id: 1, name: "Asha" },
  { id: 2, name: "Ravi" },
  { id: 3, name: "Meera" },
  { id: 4, name: "Kabir" },
];
/** Run 5 belongs to someone who is not in the table. */
export const RUNS: Run[] = [
  { id: 1, owner: 4 },
  { id: 2, owner: 1 },
  { id: 3, owner: 2 },
  { id: 4, owner: 4 },
  { id: 5, owner: 6 },
  { id: 6, owner: 1 },
];

export const METHODS = ["nested loop", "with an index", "hash join", "merge join"] as const;
export type Method = (typeof METHODS)[number];

export type JoinStep = {
  /** The people and the runs looked at, by id. */
  people: number[];
  runs: number[];
  work: number;
  /** Pairs found so far: a person's id and a run's. */
  found: [number, number][];
  says: string;
};

export const sortedRuns = [...RUNS].sort((a, b) => a.owner - b.owner || a.id - b.id);
const list = (ids: number[]) => (ids.length === 1 ? `run ${ids[0]}` : `runs ${ids.join(" and ")}`);

export function joinSteps(method: Method): JoinStep[] {
  const steps: JoinStep[] = [];
  const found: [number, number][] = [];
  const add = (step: Omit<JoinStep, "found">) => steps.push({ ...step, found: [...found] });

  if (method === "nested loop" || method === "with an index")
    for (const p of PEOPLE) {
      const mine = RUNS.filter((r) => r.owner === p.id).map((r) => r.id);
      for (const id of mine) found.push([p.id, id]);
      const got = mine.length ? `${list(mine)}` : "none";
      if (method === "nested loop")
        add({
          people: [p.id],
          runs: RUNS.map((r) => r.id),
          work: RUNS.length,
          says: `${p.name} is compared with every run, 6 comparisons: ${got}.`,
        });
      else
        add({
          people: [p.id],
          runs: mine,
          work: 1,
          says: `One look in the index on owner_id for ${p.id}, ${p.name}: ${got}. No other run is touched.`,
        });
    }

  if (method === "hash join") {
    add({
      people: PEOPLE.map((p) => p.id),
      runs: [],
      work: PEOPLE.length,
      says: "The smaller table goes into a hash table by id: 4 rows put in. Nothing is joined yet.",
    });
    for (const r of RUNS) {
      const p = PEOPLE.find((x) => x.id === r.owner);
      if (p) found.push([p.id, r.id]);
      add({
        people: p ? [p.id] : [],
        runs: [r.id],
        work: 1,
        says: p
          ? `Run ${r.id} looks up owner ${r.owner} and finds ${p.name}, at once.`
          : `Run ${r.id} looks up owner ${r.owner}. There is no such person, so no pair.`,
      });
    }
  }

  if (method === "merge join") {
    let [i, j] = [0, 0];
    while (i < PEOPLE.length && j < sortedRuns.length) {
      const [p, r] = [PEOPLE[i], sortedRuns[j]];
      if (p.id === r.owner) {
        found.push([p.id, r.id]);
        add({
          people: [p.id],
          runs: [r.id],
          work: 1,
          says: `${p.id} and ${r.owner} are equal: a pair. On to the next run.`,
        });
        j++;
      } else {
        add({
          people: [p.id],
          runs: [r.id],
          work: 1,
          says: `${p.id} is less than ${r.owner}, and every run after this one has an owner as great, so ${p.name} is done. On to the next person.`,
        });
        i++;
      }
    }
  }
  return steps;
}

/** The work at a real size: comparisons, page reads of an index four pages deep, or rows put in and looked up. */
export function realWork(people: number, runs: number): Record<Method, number> {
  return {
    "nested loop": people * runs,
    "with an index": people * 4,
    "hash join": people + runs,
    "merge join": people + runs,
  };
}
