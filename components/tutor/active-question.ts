"use client";

/**
 * Which question the learner is working on, for the one tutor on the page,
 * as in Axiom. A lesson holds many questions in its flow, so each question
 * says how it stands, and the question last touched is the one the tutor
 * talks about. Until one is touched, the tutor talks about the lesson.
 */
import { useSyncExternalStore } from "react";

export type QuestionStatus = {
  /** "Question 3 of 9": how the tutor names it. */
  label: string;
  /** Solved: open for discussion. */
  finished: boolean;
  /** What goes with each message: a code question's code in the editor, or a proof as it stands in its box. */
  work: "code" | "draft" | null;
  /** Answers or test runs so far: after three, the tutor offers a worked example. */
  attempts: number;
};

type State = { active: string | null; questions: Record<string, QuestionStatus> };

let state: State = { active: null, questions: {} };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const EMPTY: State = { active: null, questions: {} };

/** A question reports how it stands, whenever that changes. */
export function reportQuestion(id: string, status: QuestionStatus) {
  const was = state.questions[id];
  if (
    was &&
    was.label === status.label &&
    was.finished === status.finished &&
    was.work === status.work &&
    was.attempts === status.attempts
  )
    return;
  state = { ...state, questions: { ...state.questions, [id]: status } };
  emit();
}

/** The learner turned to this question, or (null) back to the lesson: the tutor follows. */
export function activateQuestion(id: string | null) {
  if (state.active === id) return;
  state = { ...state, active: id };
  emit();
}

/** A question left the page. */
export function forgetQuestion(id: string) {
  if (!(id in state.questions) && state.active !== id) return;
  const questions = { ...state.questions };
  delete questions[id];
  state = { active: state.active === id ? null : state.active, questions };
  emit();
}

/** The question the tutor should talk about, with how it stands, or null for the lesson. */
export function useActiveQuestion(): ({ id: string } & QuestionStatus) | null {
  const s = useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
  if (!s.active) return null;
  const status = s.questions[s.active];
  return status ? { id: s.active, ...status } : null;
}
