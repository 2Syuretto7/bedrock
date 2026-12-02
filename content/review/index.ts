import "server-only";
/**
 * Every review template, found by id and by the idea it asks about. Server
 * only: each question a template makes carries its answer.
 */
import { REVIEWS } from "@/content/lessons/reviews";
import type { ReviewTemplate } from "@/engine/review/types";
import { SCHOOL_REVIEW } from "./school";

const ALL: ReviewTemplate[] = [...SCHOOL_REVIEW, ...Object.values(REVIEWS).flat()];

const byId = new Map(ALL.map((template) => [template.id, template]));
const byConcept = new Map<string, ReviewTemplate[]>();
for (const template of ALL) {
  byConcept.set(template.concept, [...(byConcept.get(template.concept) ?? []), template]);
}

export function reviewTemplate(id: string): ReviewTemplate | null {
  return byId.get(id) ?? null;
}

export function templatesFor(concept: string): ReviewTemplate[] {
  return byConcept.get(concept) ?? [];
}

/** The school arithmetic reviewed before the first lesson, which has nothing earlier. */
export const SCHOOL_CONCEPTS = [...new Set(SCHOOL_REVIEW.map((template) => template.concept))];
