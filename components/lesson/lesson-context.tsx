"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { TryItSpec } from "@/content/types";

/**
 * What the parts of a lesson need to know about the lesson they sit in:
 * its id, and its code to try.
 */
type LessonContextValue = { lessonId: string; tries: TryItSpec[] };

const LessonContext = createContext<LessonContextValue | null>(null);

export function LessonProvider({ lessonId, tries, children }: LessonContextValue & { children: ReactNode }) {
  return <LessonContext.Provider value={{ lessonId, tries }}>{children}</LessonContext.Provider>;
}

function useLesson() {
  const value = useContext(LessonContext);
  if (!value) throw new Error("Lesson parts must sit inside a LessonProvider");
  return value;
}

export function useLessonId() {
  return useLesson().lessonId;
}

export function useTryIt(id: string) {
  const { tries } = useLesson();
  const spec = tries.find((item) => item.id === id);
  if (!spec) throw new Error(`Try-it ${id} is not in this lesson's spec`);
  return spec;
}
