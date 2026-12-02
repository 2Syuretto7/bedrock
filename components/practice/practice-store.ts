"use client";

/**
 * The lesson's practice as the server last sent it, for the parts of the
 * page that show it. The lesson itself is built once and served from the
 * cache; the practice is this learner's, now, so it streams in separately
 * (./practice-data.tsx) and every slot, the spaced review at the top and
 * the end of the lesson read it from here.
 */
import { useSyncExternalStore } from "react";
import type { LessonPractice } from "@/lib/learn/view-types";

export type PracticeState = LessonPractice & { lessonId: string; firstSlot: string | null };

/** The editor's id for a served code question, which the tutor uses to read the code in it. */
export const editorIdOf = (instanceId: string) => `q${instanceId}`;

let state: PracticeState | null = null;
const listeners = new Set<() => void>();

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setPractice(next: PracticeState | null) {
  if (state === next) return;
  state = next;
  listeners.forEach((l) => l());
}

/** The practice on this lesson's page; null while it loads. */
export function usePractice(lessonId: string): PracticeState | null {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => null,
  );
  return s && s.lessonId === lessonId ? s : null;
}
