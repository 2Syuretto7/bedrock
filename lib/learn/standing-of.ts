/**
 * Reads where the learner stands, as the Map, an idea's page, a lesson's
 * page and the home page show it: each idea's progress and spaced recalls,
 * which lessons are complete, and the capstones written and passed. Free of
 * Next.js, so it is tested against PGlite; ./standing.ts reads it once per
 * request.
 */
import { CAPSTONES } from "@/content/capstones";
import { capstoneSubmissions } from "@/db/schema";
import { TRACKS } from "@/content/curriculum";
import { recallState } from "@/engine/learn/ladder";
import { DEFAULT_TIME_ZONE } from "@/engine/learn/time";
import { standingsOf } from "@/lib/capstone/state";
import type { Standing } from "@/lib/map";
import { learnerSettings, lessonStates, loadProgress, loadRecallAnswers, type AppDb } from "./store";

/** The track a module sits in, or the track itself when a capstone names one. */
function trackOf(id: string): string | null {
  for (const track of TRACKS) {
    if (track.id === id) return track.id;
    if (track.strands.some((strand) => strand.modules.some((m) => m.id === id))) return track.id;
  }
  return null;
}

export async function loadStanding(db: AppDb, now = new Date()): Promise<Standing> {
  const [progress, lessons, answers, settings, submissions] = await Promise.all([
    loadProgress(db),
    lessonStates(db),
    loadRecallAnswers(db),
    learnerSettings(db),
    db.select().from(capstoneSubmissions),
  ]);
  const capstones = standingsOf(submissions, now);
  const timeZone = settings.timeZone ?? DEFAULT_TIME_ZONE;
  const recalls = new Map(
    [...progress].map(([id, p]) => [id, recallState(p.masteredAt, answers.get(id) ?? [], timeZone)] as const),
  );
  const closing: Standing["closing"] = { modules: new Map(), tracks: new Map() };
  for (const capstone of CAPSTONES) {
    const passedAt = capstones.get(capstone.id)?.passedAt ?? null;
    if (capstone.kind === "mini") closing.modules.set(capstone.module, passedAt);
    else {
      const track = trackOf(capstone.module);
      if (track) closing.tracks.set(track, passedAt);
    }
  }
  return { progress, lessons, recalls, closing, now };
}
