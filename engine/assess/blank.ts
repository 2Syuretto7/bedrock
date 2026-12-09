import type { Answer } from "./answers";

/**
 * What to say to an answer with nothing in it: nothing typed, nothing chosen.
 * Such an answer is never sent (`components/practice/practice-question.tsx`)
 * nor marked and recorded (`answerPracticeItem`), so a press of Check or
 * Enter too soon never spends a question's first answer, nor closes a recall
 * question with its solution shown. Apart from the marker, so that the
 * browser can ask it without loading the marker.
 */
export function blankAnswer(answer: Answer): string | null {
  switch (answer.kind) {
    case "number":
    case "word":
    case "written":
      return answer.text.trim() === "" ? "Write an answer first." : null;
    case "output":
      return answer.text.trim() === "" ? "Write what the code prints first." : null;
    case "expression":
      return answer.latex.trim() === "" ? "Write an answer first." : null;
    case "choice":
      return answer.selected < 0 ? "Choose one of the answers first." : null;
    default:
      return null;
  }
}
