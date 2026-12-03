import "server-only";
/**
 * Where the learner stands, read fresh for each request: each idea's
 * progress on the mastery model and which lessons are started or done.
 * The Map, its concept pages and the tutor read it.
 */
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/lib/db";
import type { Standing } from "@/lib/map";
import { lessonStates, loadProgress, settleLessons, type AppDb } from "./store";

export const standing = cache(async (): Promise<Standing> => {
  // Progress is this learner's, now: never baked into a build.
  await connection();
  const store = db() as unknown as AppDb;
  await settleLessons(store);
  const [progress, lessons] = await Promise.all([loadProgress(store), lessonStates(store)]);
  return { progress, lessons, now: new Date() };
});
