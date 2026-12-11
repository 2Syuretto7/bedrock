/**
 * The syllabus: every module of every track planned from the concepts it
 * must teach deeply, densely and rigorously, as Arnav set. A module has as
 * many lessons as its concepts need: two to four closely linked concepts to
 * a lesson of about 50 minutes, so one module has two lessons and another
 * fifteen. Each plan says why it has the count it has
 * (tests/unit/syllabus.test.ts).
 *
 * A written module matches its plan lesson for lesson and concept for
 * concept, unless the audit found it sized wrongly or thin, when its plan
 * says what the rewrite changes (`rewrite`). Concept ids already taught are
 * kept, so the learner's history stays with them; a lesson the plan drops is
 * named in RETIRED_LESSONS with where its concepts went.
 *
 * Server only: nothing a page renders reads it.
 */
import type { ModulePlan } from "@/content/types";
import { DATA, DISTRIBUTED, HPC, MLOPS, ML_ENGINEERING, SECURITY } from "./engineering";
import { FOUNDATIONS_MATHS } from "./foundations-maths";
import { FOUNDATIONS_PYTHON } from "./foundations-python";
import { MATHEMATICS } from "./mathematics";
import { ML } from "./ml";
import { SOFTWARE } from "./software";

export const SYLLABUS: ModulePlan[] = [
  ...FOUNDATIONS_PYTHON,
  ...FOUNDATIONS_MATHS,
  ...MATHEMATICS,
  ...SOFTWARE,
  ...ML,
  ...ML_ENGINEERING,
  ...DISTRIBUTED,
  ...DATA,
  ...MLOPS,
  ...HPC,
  ...SECURITY,
];

/** The plan for a module, by its id. */
export function planFor(moduleId: string): ModulePlan | undefined {
  return SYLLABUS.find((p) => p.module === moduleId);
}

// Written lessons the syllabus drops, and where their concepts went.
export { RETIRED_LESSONS } from "@/content/retired";
