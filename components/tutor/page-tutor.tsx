"use client";

import { editorIdOf } from "@/components/practice/practice-store";
import { useWorkbench } from "@/components/workbench/workbench";
import { activateQuestion, useActiveQuestion } from "./active-question";
import { TutorPanel } from "./tutor-panel";

/**
 * The one tutor on a lesson page, shown in the Tutor tab. As in Axiom, it
 * talks about the question the learner last turned to, with hints only
 * until that question is solved, and a worked example of a question like it
 * after three different attempts; before any question is touched, it talks
 * about the lesson. On a code question, each message carries the code in
 * the editor.
 */
export function PageTutor({ lessonId }: { lessonId: string }) {
  const question = useActiveQuestion();
  const { codeOf } = useWorkbench();
  if (question) {
    return (
      <TutorPanel
        key={question.id}
        scope={{ kind: "question", lessonId, questionId: question.id }}
        finished={question.finished}
        questionLabel={question.label}
        attempts={question.attempts}
        codeOf={question.code ? () => codeOf(editorIdOf(question.id)) : undefined}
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
  return <TutorPanel key="lesson" scope={{ kind: "lesson", lessonId }} />;
}
