/**
 * A question as the tutor reads it: what the page shows, its key and its
 * worked solution. Free of Next.js and the database, so the tutor's evals
 * build exactly what the app gives the tutor (tests/eval/).
 */
import { argumentText, pretty, proofText } from "@/engine/assess/logic/describe";
import { RULE_NAMES } from "@/engine/assess/logic/fitch";
import { CRITERIA } from "@/engine/assess/rubric";
import { isCode, isFitch, isWritten, type BankItem } from "@/engine/learn/items";
import { languageOf, testLanguageOf } from "@/runners/runner";
import type { CodeContext } from "@/engine/review/types";
import type { QuestionMaterial } from "./prompts";

export const fence = (code: string, language = "python") => `\`\`\`${language}\n${code.replace(/\n+$/, "")}\n\`\`\``;

/** Each kind of question's code, as Markdown names it. */
const FENCE: Record<NonNullable<CodeContext["lang"]> | "python", string> = {
  python: "python",
  shell: "bash",
  c: "c",
  cpp: "cpp",
  ts: "typescript",
  sql: "sql",
  sessions: "sql",
  dockerfile: "dockerfile",
  yaml: "yaml",
  text: "text",
};

/** The language a code question's answer is written in, when it is not Python. */
export function writtenIn(fileName: string): { language?: "typescript" | "sql" } {
  const language = languageOf(fileName);
  return language === "python" ? {} : { language };
}

/** A question as the page shows it, in Markdown: the prompt, then any code, or a code question's tests. */
export function shownPrompt(item: BankItem): string {
  const q = item.question;
  if (q.kind === "code")
    return `${item.prompt}\n\nThe tests it must pass:\n\n${fence(q.tests, testLanguageOf(q.fileName))}`;
  if (q.kind === "truth-table") return `${item.prompt}\n\nThe sentence: ${pretty(q.formula)}`;
  if (q.kind === "validity") return `${item.prompt}\n\nThe argument:\n${argumentText(q.premises, q.conclusion)}`;
  if (q.kind === "fitch") {
    const premises = q.premises.length ? q.premises.map(pretty).join(", ") : "none";
    const rules = q.rules ? `\nRules allowed: ${q.rules.map((r) => `${r} (${RULE_NAMES[r]})`).join(", ")}` : "";
    return `${item.prompt}\n\nPremises: ${premises}\nProve: ${pretty(q.goal)}${rules}`;
  }
  const code = "code" in q ? q.code : undefined;
  if (!code) return item.prompt;
  const lang = "lang" in q ? q.lang : undefined;
  const command = "command" in q && q.command ? `\n\nRun as: \`${q.command}\`` : "";
  return `${item.prompt}\n\n${fence(code, FENCE[lang ?? "python"])}${command}`;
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
      ...writtenIn(item.question.fileName),
      hints: item.hints,
    };
  }
  if (isFitch(item)) {
    return {
      prompt: shownPrompt(item),
      kind: "fitch",
      key: null,
      solution: proofText(item.solution),
      hints: item.hints,
    };
  }
  if (isWritten(item)) {
    const criteria = CRITERIA[item.question.genre];
    return {
      prompt: shownPrompt(item),
      kind: "written",
      genre: item.question.genre,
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
