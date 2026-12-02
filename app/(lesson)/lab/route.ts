import { connection } from "next/server";
import { db } from "@/lib/db";
import { nextStep } from "@/lib/learn/next";
import { readSet, type AppDb } from "@/lib/learn/store";

/**
 * The Lab opens where the Learn button would: the lesson whose questions are
 * open, the lesson in progress, or the lesson Learn would choose next. It only looks; the button itself records
 * the decision and starts the questions. The proxy has already checked the
 * session. The redirect is relative, so it stays on whichever host the
 * request came to.
 */
export async function GET() {
  await connection();
  const step = await nextStep();
  const lessonId =
    "lessonId" in step
      ? step.lessonId
      : step.action === "resume" && step.kind === "practice"
        ? (await readSet(db() as unknown as AppDb, step.setId))?.lessonId
        : undefined;
  const href = lessonId ? `/lab/${lessonId}` : "/";
  return new Response(null, {
    status: 307,
    headers: { Location: href, "Cache-Control": "no-store" },
  });
}
