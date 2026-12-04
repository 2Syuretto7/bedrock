import { connection } from "next/server";
import { nextStep } from "@/lib/learn/next";

/**
 * /lessons opens where the Learn button would: the lesson in progress, the
 * capstone, or the lesson Learn would choose next. It only looks; the button itself records
 * the decision and starts the questions. The proxy has already checked the
 * session. The redirect is relative, so it stays on whichever host the
 * request came to.
 */
export async function GET() {
  await connection();
  const step = await nextStep();
  const href =
    "lessonId" in step
      ? `/lessons/${step.lessonId}`
      : step.action === "milestone"
        ? `/capstones/${step.capstoneId}`
        : "/";
  return new Response(null, {
    status: 307,
    headers: { Location: href, "Cache-Control": "no-store" },
  });
}
