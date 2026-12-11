/**
 * Reads where the learner stands, as the Map, an idea's page, a lesson's
 * page and the home page show it: each idea's progress and spaced recalls,
 * which lessons are complete and when, and the capstones written and passed.
 * Free of Next.js, so it is tested against PGlite; ./standing.ts reads it
 * once per request.
 */
import { CAPSTONES } from "@/content/capstones";
import { capstoneSubmissions, lessonProgress } from "@/db/schema";
import { TRACKS } from "@/content/curriculum";
import { recallState } from "@/engine/learn/ladder";
import { DEFAULT_TIME_ZONE } from "@/engine/learn/time";
import { standingsOf } from "@/lib/capstone/state";
import type { Standing } from "@/lib/map";
import { learnerSettings, loadLearnt, loadProgress, loadRecallAnswers, type AppDb } from "./store";

/** The track a module sits in, or the track itself when a capstone names one. */
function trackOf(id: string): string | null {
  for (const track of TRACKS) {
    if (track.id === id) return track.id;
    if (track.strands.some((strand) => strand.modules.some((m) => m.id === id))) return track.id;
  }
  return null;
}

export async function loadStanding(db: AppDb, now = new Date()): Promise<Standing> {
  const progress = await loadProgress(db);
  const [lessonRows, answers, settings, submissions, learnt] = await Promise.all([
    db
      .select({
        lessonId: lessonProgress.lessonId,
        status: lessonProgress.status,
        completedAt: lessonProgress.completedAt,
      })
      .from(lessonProgress),
    loadRecallAnswers(db),
    learnerSettings(db),
    db.select().from(capstoneSubmissions),
    loadLearnt(db, progress),
  ]);
  const lessons = new Map(lessonRows.map((r) => [r.lessonId, r.status]));
  const completedAt = new Map(
    lessonRows.flatMap((r) =>
      r.status === "completed" && r.completedAt ? [[r.lessonId, r.completedAt] as const] : [],
    ),
  );
  const capstones = standingsOf(submissions, now, CAPSTONES);
  const timeZone = settings.timeZone ?? DEFAULT_TIME_ZONE;
  const recalls = new Map(
    [...progress].map(([id, p]) => [id, recallState(p.masteredAt, answers.get(id) ?? [], timeZone)] as const),
  );
  const closing: Standing["closing"] = { ideas: new Map(), tracks: new Map() };
  for (const capstone of CAPSTONES) {
    const standing = capstones.get(capstone.id);
    // A mini-capstone's pass marks every idea it closed when it was graded, as in Axiom; an idea
    // it has closed only since waits for a pass of its own.
    if (capstone.kind === "mini")
      for (const id of capstone.closes) closing.ideas.set(id, standing?.credited?.get(id) ?? null);
    else {
      const track = trackOf(capstone.module);
      if (track) closing.tracks.set(track, standing?.passedAt ?? null);
    }
  }
  return { progress, lessons, completedAt, recalls, closing, learnt, now };
}
