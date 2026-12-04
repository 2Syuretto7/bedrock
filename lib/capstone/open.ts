import "server-only";
/**
 * Whether a capstone not yet started may be begun. It opens once every idea
 * it closes has passed Practice, or sooner when Learn brings the learner to
 * it because no lesson can come next (engine/learn/engine.ts, step 4), so a
 * slip at the end of what is written never leaves Learn pointing at a
 * locked page.
 */
import type { CapstoneSpec } from "@/content/capstones/types";
import { decide } from "@/engine/learn/engine";
import type { ConceptProgress } from "@/engine/learn/mastery";
import { learning } from "@/lib/learn/graph";
import { loadSnapshot, type AppDb } from "@/lib/learn/store";

/** The ideas the capstone closes that have not yet passed Practice. */
export const notYetPractised = (capstone: CapstoneSpec, progress: Map<string, ConceptProgress>) =>
  capstone.closes.filter((id) => !progress.get(id)?.masteredAt);

export async function mayBegin(
  db: AppDb,
  capstone: CapstoneSpec,
  progress: Map<string, ConceptProgress>,
  now = new Date(),
) {
  if (notYetPractised(capstone, progress).length === 0) return true;
  const next = decide(learning().graph, await loadSnapshot(db, now));
  return next.action === "milestone" && next.capstoneId === capstone.id;
}
