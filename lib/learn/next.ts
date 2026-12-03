import "server-only";
/**
 * What a press of Learn would do now, as Axiom's home page reads it: the
 * engine's decision (engine/learn/engine.ts) on this learner's snapshot,
 * worked out once per request. The button itself decides afresh on the
 * server when it is pressed (app/(lesson)/lab/actions.ts).
 */
import { connection } from "next/server";
import { cache } from "react";
import { moduleOf, SEQUENCE } from "@/content/curriculum";
import { decide, type Decision } from "@/engine/learn/engine";
import { db } from "@/lib/db";
import { mapIdeaCount } from "@/lib/map";
import { learning } from "./graph";
import { loadSnapshot, masteredCount, settleLessons, type AppDb } from "./store";

export const nextStep = cache(async (): Promise<Decision> => {
  await connection();
  const store = db() as unknown as AppDb;
  await settleLessons(store);
  return decide(learning().graph, await loadSnapshot(store));
});

/** The module the next step sits in, for the home page's eyebrow ("Python 1"); the first module before any. */
export function moduleLabel(step: Decision | null): string {
  const lessonId = step && "lessonId" in step ? step.lessonId : (learning().graph.lessons[0]?.id ?? SEQUENCE[0]);
  return moduleOf(lessonId)?.module.label ?? "Bedrock";
}

/** The home page's footer line, as in Axiom ("26 concepts · 0 mastered"). */
export async function studyStats(): Promise<{ concepts: number; mastered: number }> {
  await connection();
  return { concepts: mapIdeaCount(), mastered: await masteredCount(db() as unknown as AppDb) };
}
