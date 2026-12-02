"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { QuestionSpec, TryItSpec } from "@/content/types";

/**
 * What a lesson's questions need to know about the lesson they sit in:
 * its id, for marking, and the questions in order, for numbering. The specs
 * hold no answers; those stay on the server.
 */
type LessonContextValue = {
  lessonId: string;
  questions: QuestionSpec[];
  tries: TryItSpec[];
};

const LessonContext = createContext<LessonContextValue | null>(null);

export function LessonProvider({
  lessonId,
  questions,
  tries,
  children,
}: LessonContextValue & { children: ReactNode }) {
  return <LessonContext.Provider value={{ lessonId, questions, tries }}>{children}</LessonContext.Provider>;
}

function useLesson() {
  const value = useContext(LessonContext);
  if (!value) throw new Error("Lesson questions must sit inside a LessonProvider");
  return value;
}

/** A question's spec and its place in the lesson. */
export function useQuestion<K extends QuestionSpec["kind"]>(id: string, kinds?: K[]) {
  const { lessonId, questions } = useLesson();
  const index = questions.findIndex((question) => question.id === id);
  const spec = questions[index];
  if (!spec) throw new Error(`Question ${id} is not in this lesson's spec`);
  if (kinds && !kinds.includes(spec.kind as K)) throw new Error(`Question ${id} is a ${spec.kind} question`);
  return {
    lessonId,
    spec: spec as Extract<QuestionSpec, { kind: K }>,
    number: index + 1,
    total: questions.length,
  };
}

export function useTryIt(id: string) {
  const { tries } = useLesson();
  const spec = tries.find((item) => item.id === id);
  if (!spec) throw new Error(`Try-it ${id} is not in this lesson's spec`);
  return spec;
}

/** The ids of every question in the lesson, in order. */
export function useQuestionIds() {
  return useLesson().questions.map((question) => question.id);
}
