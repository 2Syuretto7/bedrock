/**
 * Builders for the syllabus, so each plan reads as a list of lessons and the
 * concepts each one teaches.
 */
import type { ModulePlan, PlannedLesson } from "@/content/types";

/** A planned lesson: its id, its title, and its concepts as [id, title] pairs. */
export function lesson(id: string, title: string, ...concepts: [string, string][]): PlannedLesson {
  return { id, title, concepts: concepts.map(([conceptId, conceptTitle]) => ({ id: conceptId, title: conceptTitle })) };
}

/** A module's plan: why it has as many lessons as it has, and the lessons. */
export function plan(module: string, why: string, lessons: PlannedLesson[], rewrite?: string): ModulePlan {
  return rewrite ? { module, why, lessons, rewrite } : { module, why, lessons };
}
