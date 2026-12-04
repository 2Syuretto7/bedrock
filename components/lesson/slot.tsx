"use client";

import { PracticeQuestion } from "@/components/practice/practice-question";
import { StartQuestions } from "@/components/practice/start-questions";
import { usePractice } from "@/components/practice/practice-store";
import { useLessonId } from "./lesson-context";

/**
 * Where practice sits in a lesson, as in Axiom: each question of the set is
 * served just after the part of the lesson it asks about. Before the
 * questions start, the first slot holds the way to start them.
 */
export function Slot({ id }: { id: string }) {
  const lessonId = useLessonId();
  const practice = usePractice(lessonId);
  if (!practice) return null;
  if (practice.kind === "start")
    return id === practice.firstSlot ? <StartQuestions lessonId={lessonId} start={practice} /> : null;
  if (practice.kind !== "set") return null;
  return (practice.bySlot[id] ?? []).map((q) => <PracticeQuestion key={q.instanceId} lessonId={lessonId} view={q} />);
}
