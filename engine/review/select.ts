/**
 * Which three ideas a lesson's review asks about. Spaced repetition, as in
 * Axiom's warm-up: the ideas from earlier lessons whose predicted recall has
 * fallen furthest come first, weighted by how much builds on them, and the
 * ideas today's lesson leans on count for more. An idea never met counts as
 * fully faded. The three come from different lessons where they can, so a
 * review spreads across what was learnt.
 */
import { memoryNow, type Memory } from "./memory";

export const REVIEW_SIZE = 3;

export type Candidate = {
  concept: string;
  /** The lesson that teaches it, to spread a review across lessons. */
  lessonId: string;
  /** How many later lessons build on it. */
  dependents: number;
};

export function urgency(candidate: Candidate, memory: Memory | undefined, now: Date, leansOn: boolean): number {
  const faded = 1 - memoryNow(memory, now);
  return faded * (1 + Math.log1p(candidate.dependents) / 2) * (leansOn ? 1.5 : 1);
}

/**
 * The ideas to review, most due first. Candidates come in teaching order,
 * earliest first, which breaks ties, so the same state always gives the
 * same choice.
 */
export function chooseConcepts({
  candidates,
  memories,
  now,
  leansOn,
  count = REVIEW_SIZE,
}: {
  candidates: Candidate[];
  memories: Map<string, Memory>;
  now: Date;
  leansOn: Set<string>;
  count?: number;
}): string[] {
  const ranked = candidates
    .map((candidate, order) => ({
      candidate,
      order,
      score: urgency(candidate, memories.get(candidate.concept), now, leansOn.has(candidate.concept)),
    }))
    .sort((a, b) => b.score - a.score || a.order - b.order);
  const chosen: string[] = [];
  const lessons = new Set<string>();
  for (const { candidate } of ranked) {
    if (chosen.length === count) break;
    if (lessons.has(candidate.lessonId)) continue;
    chosen.push(candidate.concept);
    lessons.add(candidate.lessonId);
  }
  for (const { candidate } of ranked) {
    if (chosen.length === count) break;
    if (!chosen.includes(candidate.concept)) chosen.push(candidate.concept);
  }
  return chosen;
}
