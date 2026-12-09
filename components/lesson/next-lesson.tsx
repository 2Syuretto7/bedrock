import type { ReactNode } from "react";
import { lessonOpen } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";

/**
 * In "Where this goes", the lesson that comes next on the path, named by
 * its own title, with a sentence on what it does. Learn opens that lesson
 * next (engine/learn/engine.ts) and the Map lists it next, and
 * tests/unit/path.test.ts checks that every lesson names the one after it
 * on the path, so the three never disagree. Shown only where that lesson
 * is open, so production never names a draft.
 */
export function NextLesson({ id, children }: { id: string; children: ReactNode }) {
  if (!Object.hasOwn(LESSONS, id) || !lessonOpen(id)) return null;
  return (
    <p data-next-lesson={id}>
      <strong className="font-medium">Next lesson, {LESSONS[id].title}.</strong> {children}
    </p>
  );
}
