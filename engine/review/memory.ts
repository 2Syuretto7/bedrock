/**
 * Memory for each idea, as in Axiom: the FSRS forgetting curve,
 * R(t) = (1 + 19/81 · t/S)^-0.5, with S the stability in days, so recall
 * falls to 90 per cent after S days. Stability and difficulty move with
 * each review by the FSRS-5 default weights.
 */

const W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11,
  0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
] as const;
const DECAY = -0.5;
const FACTOR = 19 / 81;
export const DAY = 86_400_000;

/** 1 Again, 2 Hard, 3 Good, 4 Easy. */
export type Rating = 1 | 2 | 3 | 4;

export const retrievability = (elapsedDays: number, stability: number) =>
  Math.pow(1 + (FACTOR * Math.max(0, elapsedDays)) / stability, DECAY);

const clampD = (d: number) => Math.min(10, Math.max(1, d));

export type Memory = { stability: number; difficulty: number; lastReviewedAt: Date };

export function firstMemory(rating: Rating, now: Date): Memory {
  return {
    stability: Math.max(0.1, W[rating - 1]),
    difficulty: clampD(W[4] - Math.exp(W[5] * (rating - 1)) + 1),
    lastReviewedAt: now,
  };
}

export function reviewMemory(memory: Memory, rating: Rating, now: Date): Memory {
  const t = (now.getTime() - memory.lastReviewedAt.getTime()) / DAY;
  const { stability: S, difficulty: D } = memory;
  const R = retrievability(t, S);

  // Difficulty moves towards the easy end with good ratings, with mean reversion.
  const d0Easy = W[4] - Math.exp(W[5] * 3) + 1;
  const delta = -W[6] * (rating - 3);
  const damped = D + (delta * (10 - D)) / 9;
  const difficulty = clampD(W[7] * d0Easy + (1 - W[7]) * damped);

  let stability: number;
  if (t < 1) {
    // A second review on the same day: FSRS-5's short-term formula.
    stability = S * Math.exp(W[17] * (rating - 3 + W[18]));
  } else if (rating === 1) {
    stability = Math.min(S, W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)));
  } else {
    const hard = rating === 2 ? W[15] : 1;
    const easy = rating === 4 ? W[16] : 1;
    stability =
      S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * hard * easy);
  }
  return { stability: Math.max(0.1, stability), difficulty, lastReviewedAt: now };
}

/** Predicted recall now, from 0 to 1; 0 for an idea never met. */
export function memoryNow(memory: Memory | null | undefined, now: Date): number {
  if (!memory) return 0;
  return retrievability((now.getTime() - memory.lastReviewedAt.getTime()) / DAY, memory.stability);
}

/** Something that happened to an idea: learnt or used in a lesson, or answered in a review. */
export type MemoryEvent = { concept: string; at: Date; rating: Rating };

/** Every idea's memory now, by replaying what happened to it in time order. */
export function replay(events: MemoryEvent[]): Map<string, Memory> {
  const memories = new Map<string, Memory>();
  for (const event of [...events].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const before = memories.get(event.concept);
    memories.set(event.concept, before ? reviewMemory(before, event.rating, event.at) : firstMemory(event.rating, event.at));
  }
  return memories;
}
