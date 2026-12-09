import "server-only";
/**
 * What a press of Learn would do now, as Axiom's home page reads it: the
 * engine's decision (engine/learn/engine.ts) on this learner's snapshot,
 * worked out once per request. The button itself decides afresh on the
 * server when it is pressed (app/(lesson)/lessons/actions.ts).
 */
import { connection } from "next/server";
import { cache } from "react";
import { CAPSTONES } from "@/content/capstones";
import { allModules, moduleOf, SEQUENCE } from "@/content/curriculum";
import { decide, type Decision } from "@/engine/learn/engine";
import { db } from "@/lib/db";
import { mapModules } from "@/lib/map";
import { learning } from "./graph";
import { standing } from "./standing";
import { loadSnapshot, settleLessons, type AppDb } from "./store";

export const nextStep = cache(async (): Promise<Decision> => {
  await connection();
  const store = db() as unknown as AppDb;
  await settleLessons(store);
  return decide(learning().graph, await loadSnapshot(store));
});

/**
 * The module the next step sits in, by its topic, for the home page's
 * eyebrow ("First programs"): a lesson's module, or the module of the
 * capstone it brings or waits for. With everything learnt, the module of
 * the last lesson on the path.
 */
export function moduleLabel(step: Decision | null): string {
  const capstoneId = step?.action === "milestone" || step?.action === "rest" ? step.capstoneId : undefined;
  if (capstoneId) {
    const closes = CAPSTONES.find((c) => c.id === capstoneId)?.module;
    const closing = allModules().find((m) => m.id === closes);
    if (closing) return closing.title;
  }
  const lessons = learning().graph.lessons;
  const lessonId =
    step && "lessonId" in step
      ? step.lessonId
      : step?.action === "rest"
        ? (lessons.at(-1)?.id ?? SEQUENCE[0])
        : (lessons[0]?.id ?? SEQUENCE[0]);
  return moduleOf(lessonId)?.module.title ?? "Bedrock";
}

/**
 * The home page's footer line, as in Axiom ("26 concepts · 0 mastered ·
 * 0 lessons complete"): the ideas on the Map, those mastered by Axiom's rule
 * (past Theory, Practice, Recall and their module's mini-capstone), and the
 * lessons whose every question is right, mastered ones included.
 */
export async function studyStats(): Promise<{ concepts: number; mastered: number; lessonsComplete: number }> {
  const modules = mapModules(await standing());
  const ideas = modules.flatMap((m) => m.concepts);
  return {
    concepts: ideas.length,
    mastered: ideas.filter((idea) => idea.mastered).length,
    lessonsComplete: modules.flatMap((m) => m.lessons).filter((l) => l.state !== "incomplete").length,
  };
}
