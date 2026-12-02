"use client";

import { useWorkbench } from "@/components/workbench/workbench";
import { activateQuestion, useActiveQuestion } from "./active-question";
import { TutorDock } from "./tutor-dock";

/**
 * The one tutor on a lesson page, as in Axiom. It talks about the question
 * the learner last turned to, with hints only until that question is
 * solved; before any question is touched, it talks about the lesson. On a
 * code question, each message carries the code in the editor.
 */
export function PageTutor({ lessonId }: { lessonId: string }) {
  const question = useActiveQuestion();
  const { codeOf } = useWorkbench();
  if (question) {
    return (
      <TutorDock
        key={question.id}
        scope={{ kind: "question", lessonId, questionId: question.id }}
        finished={question.finished}
        questionLabel={question.label}
        codeOf={question.code ? () => codeOf(question.id) : undefined}
        aside={
          <button
            type="button"
            onClick={() => activateQuestion(null)}
            className="text-small text-ink-secondary underline-offset-4 hover:text-ink hover:underline"
          >
            Talk about the lesson instead
          </button>
        }
      />
    );
  }
  return <TutorDock key="lesson" scope={{ kind: "lesson", lessonId }} />;
}
