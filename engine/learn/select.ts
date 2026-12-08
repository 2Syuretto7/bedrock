/**
 * Which items a practice set serves, and in what order. Pure, so it can be
 * tested without a database.
 *
 * A set mixes fluency items, System 1's choices, with reasoning items:
 * System 1's short answers and System 2's long ones, proofs and programs.
 * The two are interleaved. Items the learner has seen least come first;
 * among those, the ones nearest the right difficulty. A set with room for
 * reasoning carries one proof when its ideas have any, as in Axiom, and
 * never more, since each takes a while to write and to grade. It asks what a
 * program prints once on each idea at most, where the idea has other
 * questions, since running the program answers that.
 */
import { STARTING_MARGIN, type ConceptProgress, type TypicalDifficulty } from "./mastery";

export type SetPurpose = "lesson" | "recall" | "mastery" | "deepen";

/** What choosing needs to know of a bank template. */
export type ItemInfo = {
  id: string;
  concept: string;
  mode: "fluency" | "reasoning";
  difficulty: number;
  /** A proof, graded against a rubric. */
  proof?: boolean;
  /** Asks what a program prints, which running it would answer: one on each idea at most, where there are others. */
  prints?: boolean;
};

/** "What does this print?" questions a set serves on one idea, while it has other questions to serve. */
export const PRINTS_PER_IDEA = 1;

/** Proofs a set carries: one where there is room for reasoning, none in a short recall set. */
const PROOFS: Record<SetPurpose, number> = { lesson: 1, mastery: 1, deepen: 1, recall: 0 };

/** Items per concept in each mode. A lesson set on one idea is five fluency and four reasoning. */
export function setShape(purpose: SetPurpose, concepts: number): { fluency: number; reasoning: number } {
  const n = Math.max(1, concepts);
  switch (purpose) {
    case "lesson":
    case "mastery":
      return { fluency: Math.max(3, Math.round(5 / n)), reasoning: Math.max(2, Math.round(4 / n)) };
    case "deepen":
      return { fluency: n === 1 ? 4 : 3, reasoning: 3 };
    case "recall":
      return { fluency: n <= 2 ? 3 : 2, reasoning: 1 };
  }
}

type Pick<T> = { item: T; order: number };

/** Alternates the two queues, fluency first, until one runs out, then the rest. */
function interleave<T>(fluency: T[], reasoning: T[]): T[] {
  const out: T[] = [];
  const f = [...fluency];
  const r = [...reasoning];
  // Spread the scarcer kind evenly through the more plentiful one.
  while (f.length || r.length) {
    if (f.length && (f.length >= r.length || !r.length)) out.push(f.shift()!);
    if (r.length) out.push(r.shift()!);
  }
  return out;
}

/** Takes from each concept in turn, so concepts are interleaved too. */
function roundRobin<T>(lists: T[][]): T[] {
  const out: T[] = [];
  const queues = lists.map((l) => [...l]);
  while (queues.some((q) => q.length)) {
    for (const q of queues) if (q.length) out.push(q.shift()!);
  }
  return out;
}

export function chooseItems<T extends ItemInfo>({
  purpose,
  conceptIds,
  itemsByConcept,
  served,
  progress,
  typical,
  random = Math.random,
}: {
  purpose: SetPurpose;
  conceptIds: string[];
  itemsByConcept: Map<string, T[]>;
  /** How many times each item has been served to this learner. */
  served: Map<string, number>;
  progress: Map<string, ConceptProgress>;
  typical: Map<string, TypicalDifficulty>;
  random?: () => number;
}): T[] {
  const shape = setShape(purpose, conceptIds.length);
  const ranked: Record<"fluency" | "reasoning", T[][]> = { fluency: [], reasoning: [] };
  const proofs: Array<{ item: T; concept: number; target: number; order: number }> = [];

  conceptIds.forEach((c, index) => {
    const items = itemsByConcept.get(c) ?? [];
    const t = typical.get(c) ?? { fluency: 0, reasoning: 0 };
    const p = progress.get(c);
    // Running a program answers what it prints, so an idea's set asks that once at most, where it can ask anything else.
    let prints = 0;
    for (const mode of ["fluency", "reasoning"] as const) {
      // Aim where about three in four are answered: just below current ability.
      const attempts = p ? (mode === "fluency" ? p.fluencyAttempts : p.reasoningAttempts) : 0;
      const theta = p ? (mode === "fluency" ? p.fluencyTheta : p.reasoningTheta) : 0;
      const target = purpose === "lesson" || purpose === "recall" || attempts === 0 ? t[mode] : theta - STARTING_MARGIN;
      const ofMode = items.filter((i) => i.mode === mode);
      for (const item of ofMode) if (item.proof) proofs.push({ item, concept: index, target, order: random() });
      const picks: Pick<T>[] = ofMode
        .filter((i) => !i.proof)
        .map((item) => ({ item, order: random() }))
        .sort(
          (a, b) =>
            (served.get(a.item.id) ?? 0) - (served.get(b.item.id) ?? 0) ||
            Math.abs(a.item.difficulty - target) - Math.abs(b.item.difficulty - target) ||
            a.order - b.order,
        );
      const taken: T[] = [];
      const held: T[] = [];
      for (const { item } of picks) {
        if (taken.length === shape[mode]) break;
        if (item.prints && prints >= PRINTS_PER_IDEA) held.push(item);
        else {
          taken.push(item);
          if (item.prints) prints += 1;
        }
      }
      ranked[mode].push([...taken, ...held].slice(0, shape[mode]));
    }
  });

  // The proof seen least, nearest its idea's target, takes the place of that idea's last reasoning pick.
  const proof = proofs.sort(
    (a, b) =>
      (served.get(a.item.id) ?? 0) - (served.get(b.item.id) ?? 0) ||
      Math.abs(a.item.difficulty - a.target) - Math.abs(b.item.difficulty - b.target) ||
      a.order - b.order,
  )[0];
  if (proof && PROOFS[purpose] > 0 && shape.reasoning > 0) {
    const slow = ranked.reasoning[proof.concept];
    ranked.reasoning[proof.concept] = [...slow.slice(0, shape.reasoning - 1), proof.item];
  }

  // Within a set, easier items come first.
  const byMode = {
    fluency: ranked.fluency.map((l) => [...l].sort((a, b) => a.difficulty - b.difficulty)),
    reasoning: ranked.reasoning.map((l) => [...l].sort((a, b) => a.difficulty - b.difficulty)),
  };

  return interleave(roundRobin(byMode.fluency), roundRobin(byMode.reasoning));
}
