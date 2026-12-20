import "server-only";
/**
 * What a press of Learn would do now: the engine's decision
 * (engine/learn/engine.ts) on this learner's snapshot, worked out once per
 * request, for the home page's button and /lessons. The button itself
 * decides afresh on the server when it is pressed
 * (app/(lesson)/lessons/actions.ts).
 */
import { connection } from "next/server";
import { cache } from "react";
import { decide, type Decision } from "@/engine/learn/engine";
import { db } from "@/lib/db";
import { learning } from "./graph";
import { loadSnapshot, settleLessons, type AppDb } from "./store";

export const nextStep = cache(async (): Promise<Decision> => {
  await connection();
  const store = db() as unknown as AppDb;
  await settleLessons(store);
  return decide(learning().graph, await loadSnapshot(store));
});
