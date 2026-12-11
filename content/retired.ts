/**
 * Written lessons the syllabus drops, each merged into another lesson that
 * now teaches its concepts. Their ids are never used again, and their
 * addresses open the lesson they went into (app/(lesson)/lessons/[lesson]).
 */
export const RETIRED_LESSONS: Record<string, { into: string; why: string }> = {
  "py-arguments": {
    into: "py-scope",
    why: "Defaults and keywords were two small concepts, and they lean on return and local names, so they join the lesson on scope.",
  },
  "py-narrowing": {
    into: "py-inspect",
    why: "Halving and shrinking are two more ways of finding a bug, beside printing and asserting.",
  },
};
