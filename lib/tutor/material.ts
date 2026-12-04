/**
 * A question as the tutor reads it: what the page shows, its key and its
 * worked solution. Free of Next.js and the database, so the tutor's evals
 * build exactly what the app gives the tutor (tests/eval/).
 */
import { CRITERIA } from "@/engine/assess/rubric";
import { isCode, isWritten, type BankItem } from "@/engine/learn/items";
import type { QuestionMaterial } from "./prompts";

export const fence = (code: string) => `\`\`\`python\n${code.replace(/\n+$/, "")}\n\`\`\``;

/** A question as the page shows it, in Markdown: the prompt, then any code, or a code question's tests. */
export function shownPrompt(item: BankItem): string {
  if (isCode(item)) return `${item.prompt}\n\nThe tests it must pass:\n\n${fence(item.question.tests)}`;
  const code = "code" in item.question ? item.question.code : undefined;
  return code ? `${item.prompt}\n\n${fence(code)}` : item.prompt;
}

/** What the tutor is given about a question: everything it needs to hint, and to know what not to say. */
export function questionMaterial(item: BankItem): QuestionMaterial {
  if (isCode(item)) {
    return {
      prompt: shownPrompt(item),
      kind: "code",
      key: null,
      solution: item.solution,
      starterCode: item.question.starterCode,
      hints: item.hints,
    };
  }
  if (isWritten(item)) {
    const criteria = CRITERIA[item.question.genre];
    return {
      prompt: shownPrompt(item),
      kind: "written",
      key: null,
      solution: item.solution,
      rubric: item.rubric.map((r) => `${criteria[r.criterion]?.label ?? r.criterion}: ${r.guide}`),
      hints: item.hints,
    };
  }
  return {
    prompt: shownPrompt(item),
    kind: item.question.kind,
    key: item.key,
    options: item.question.kind === "choice" ? item.question.options : undefined,
    ...(item.typed ? { typedKey: item.typed.key } : {}),
    solution: item.explanation,
    hints: item.hints,
  };
}
