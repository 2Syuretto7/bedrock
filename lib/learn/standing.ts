import "server-only";
/**
 * Where the learner stands, read fresh for each request (./standing-of.ts):
 * each idea's progress and spaced recalls, which lessons are started or
 * complete, and the capstones passed. The Map, its concept pages and the
 * home page read it.
 */
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/lib/db";
import type { Standing } from "@/lib/map";
import { loadStanding } from "./standing-of";
import { settleLessons, type AppDb } from "./store";

export const standing = cache(async (): Promise<Standing> => {
  // Progress is this learner's, now: never baked into a build.
  await connection();
  const store = db() as unknown as AppDb;
  await settleLessons(store);
  return loadStanding(store);
});
