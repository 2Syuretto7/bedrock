import "server-only";
/**
 * Turns the content into what the Learn engine reasons over, as Axiom's
 * content graph does: the ideas, the edges between them, the lessons in
 * teaching order, and each idea's typical question difficulty. Built once
 * per server.
 *
 * A lesson's `requires` are the hard prerequisites of every idea it
 * teaches, which decide the capstones a lesson waits for; its `revisits`
 * and its optional `links` (formalises, applies, contrasts) are horizontal
 * edges, shown on an idea's page, and never gate. A capstone is open once
 * every idea it closes is taught by an open lesson.
 */
import { BANK } from "@/content/bank";
import { CAPSTONES } from "@/content/capstones";
import type { CapstoneSpec } from "@/content/capstones/types";
import { draftsVisible, pathLessons, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { lessonLinks } from "@/content/links";
import type { EngineConcept, EngineEdge, EngineGraph } from "@/engine/learn/engine";
import type { BankTemplate } from "@/engine/learn/items";
import type { TypicalDifficulty } from "@/engine/learn/mastery";

const median = (xs: number[]): number => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

/** The median difficulty of an idea's questions in each mode: what "a typical question" means. */
export function typicalDifficulty(items: BankTemplate[]): TypicalDifficulty {
  return {
    fluency: median(items.filter((i) => i.mode === "fluency").map((i) => i.difficulty)),
    reasoning: median(items.filter((i) => i.mode === "reasoning").map((i) => i.difficulty)),
  };
}

export function templatesByConcept(bank: BankTemplate[]): Map<string, BankTemplate[]> {
  const out = new Map<string, BankTemplate[]>();
  for (const t of bank) out.set(t.concept, [...(out.get(t.concept) ?? []), t]);
  return out;
}

/** The strands whose lessons teach programming: Foundations' Python, then Software engineering. */
export const PROGRAMMING_STRANDS: readonly string[] = ["python", "software"];

/**
 * Programming or mathematics, by the strand the lesson sits in:
 * Foundations' Python and Software engineering are programming,
 * Foundations' maths and the Mathematics track are mathematics.
 */
function subjectOf(lessonId: string): EngineConcept["subject"] {
  for (const track of TRACKS) {
    for (const strand of track.strands) {
      if (strand.modules.some((m) => m.lessons.includes(lessonId)))
        return PROGRAMMING_STRANDS.includes(strand.id) ? "python" : "mathematics";
    }
  }
  return "mathematics";
}

/**
 * A lesson is open once its module is (published, or drafts are visible, as
 * in Axiom) and every idea it teaches has questions in both modes, so
 * mastery can be reached. A draft module's ideas are left out altogether.
 */
export function buildGraph(
  bank: BankTemplate[] = BANK,
  capstones: CapstoneSpec[] = CAPSTONES,
  { drafts = draftsVisible() }: { drafts?: boolean } = {},
): EngineGraph {
  const byConcept = templatesByConcept(bank);
  const practised = (c: string) => {
    const items = byConcept.get(c) ?? [];
    return items.some((i) => i.mode === "fluency") && items.some((i) => i.mode === "reasoning");
  };
  // The lessons in the one order Learn opens them, as the Map lists them (content/curriculum.ts).
  const ordered = pathLessons(drafts)
    .filter((id) => Object.hasOwn(LESSONS, id))
    .map((id) => LESSONS[id]);
  const concepts = new Map<string, EngineConcept>();
  const edges: EngineEdge[] = [];
  for (const lesson of ordered) {
    const subject = subjectOf(lesson.id);
    for (const c of lesson.teaches) concepts.set(c.id, { id: c.id, title: c.title, subject });
    for (const c of lesson.teaches) {
      for (const r of lesson.requires) edges.push({ from: r, to: c.id, type: "requires" });
    }
  }
  // Revisits, and links that may reach a later idea or the other strand:
  // kept once both ends are open.
  for (const link of ordered.flatMap(lessonLinks)) {
    if (concepts.has(link.from) && concepts.has(link.to)) edges.push({ from: link.from, to: link.to, type: link.type });
  }
  const lessons = ordered
    .filter((l) => l.teaches.every((c) => practised(c.id)))
    .map((l) => ({ id: l.id, title: l.title, teaches: l.teaches.map((c) => c.id) }));
  const taught = new Set(lessons.flatMap((l) => l.teaches));
  return {
    concepts,
    edges,
    lessons,
    typical: new Map([...concepts.keys()].map((c) => [c, typicalDifficulty(byConcept.get(c) ?? [])])),
    capstones: capstones
      .filter((c) => c.closes.every((id) => taught.has(id)))
      .map((c) => ({ id: c.id, kind: c.kind, title: c.title, closes: c.closes, minutes: c.minutes })),
  };
}

type Learning = { graph: EngineGraph; itemsByConcept: Map<string, BankTemplate[]> };
let cached: Learning | undefined;

/** The engine's graph and the bank by idea, built once per server. */
export function learning(): Learning {
  cached ??= { graph: buildGraph(), itemsByConcept: templatesByConcept(BANK) };
  return cached;
}

export function isOpenLesson(lessonId: string): boolean {
  return learning().graph.lessons.some((l) => l.id === lessonId);
}

export function conceptTitles(ids: string[]): string {
  const titles = ids.map((id) => learning().graph.concepts.get(id)?.title ?? id);
  if (titles.length <= 1) return titles[0] ?? "";
  return `${titles.slice(0, -1).join(", ")} and ${titles.at(-1)}`;
}

/** A capstone open to the learner, with its parts, or undefined, as in Axiom. */
export function openCapstone(capstoneId: string): CapstoneSpec | undefined {
  if (!learning().graph.capstones?.some((c) => c.id === capstoneId)) return undefined;
  return CAPSTONES.find((c) => c.id === capstoneId);
}
