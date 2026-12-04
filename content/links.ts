/**
 * The links between ideas besides `requires`, as Axiom's content graph has
 * them: a lesson's `revisits`, from each earlier idea to every idea the
 * lesson teaches, and its own `links` (formalises, applies, contrasts). They
 * show on an idea's page and weigh in Learn's link scores; only `requires`
 * gates.
 */
import type { LessonSpec, LinkType } from "./types";

export type HorizontalLink = {
  type: "revisits" | LinkType;
  from: string;
  to: string;
  note: string | null;
};

export function lessonLinks(lesson: LessonSpec): HorizontalLink[] {
  return [
    ...(lesson.revisits ?? []).flatMap((from) =>
      lesson.teaches.map((c) => ({ type: "revisits" as const, from, to: c.id, note: null })),
    ),
    ...(lesson.links ?? []).map((l) => ({ type: l.type, from: l.from, to: l.to, note: l.note ?? null })),
  ];
}
