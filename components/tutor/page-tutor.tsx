"use client";

import { editorIdOf } from "@/components/practice/practice-store";
import { useWorkbench } from "@/components/workbench/workbench";
import { activateQuestion, useActiveQuestion } from "./active-question";
import { TutorPanel } from "./tutor-panel";
import { workingOf } from "./working";

/**
 * The one tutor on a lesson page, shown in the Tutor tab. As in Axiom, it
 * talks about the question the learner last turned to, with hints only
 * until that question is solved, and a worked example of a question like it
 * after three different attempts; before any question is touched, it talks
 * about the lesson. Each message carries the learner's work as it stands:
 * the code in the editor, or the proof in its box.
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
        workOf={
          question.work === "code"
            ? () => codeOf(editorIdOf(question.id))
            : question.work === "draft"
              ? () => workingOf(question.id)
              : undefined
        }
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
