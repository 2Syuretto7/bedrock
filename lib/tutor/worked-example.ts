/**
 * Choosing the worked example for a stuck learner, as in Axiom: a sibling of
 * their question, never the question itself. Pure, so it is tested without
 * a database.
 */
import { proofText } from "@/engine/assess/logic/describe";
import { isCode, isFitch, isWritten, type BankItem, type Mode } from "@/engine/learn/items";
import { languageOf } from "@/runners/runner";
import { shownPrompt } from "./material";

/** Attempts that differ from one another: sending the same answer again does not count twice. */
export function genuineAttempts(answers: unknown[]): number {
  return new Set(answers.map((a) => JSON.stringify(a))).size;
}

/** What choosing needs to know of a bank template. */
export type SiblingInfo = { id: string; mode: Mode; difficulty: number; kind: string };

/**
 * The sibling to work through. It must be a different question on the same
 * idea, and not one the learner has open now, whose solution would give that
 * one away. Among the rest, the closest match comes first: the same kind of
 * answer, the same mode, the one seen least, the nearest difficulty.
 */
export function pickSibling<T extends SiblingInfo>(
  templates: T[],
  current: {
    templateId: string;
    mode: Mode;
    kind: string;
    difficulty: number;
    /** Templates the learner has served and not yet finished. */
    open: Set<string>;
    served: Map<string, number>;
  },
): T | null {
  const candidates = templates.filter((t) => t.id !== current.templateId && !current.open.has(t.id));
  const rank = (t: T) => [
    t.kind === current.kind ? 0 : 1,
    t.mode === current.mode ? 0 : 1,
    current.served.get(t.id) ?? 0,
    Math.abs(t.difficulty - current.difficulty),
  ];
  return (
    candidates.sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      for (let k = 0; k < ra.length; k++) if (ra[k] !== rb[k]) return ra[k] - rb[k];
      return a.id.localeCompare(b.id);
    })[0] ?? null
  );
}

const fence = (code: string, language = "python") => `\`\`\`${language}\n${code.replace(/\n+$/, "")}\n\`\`\``;

/**
 * A worked example in Markdown: the sibling question as the page would show
 * it, then its worked solution. `answer` is a quick question's answer, in
 * Markdown, as the page shows it once solved.
 */
export function workedExampleText(item: BankItem, answer: string): string {
  const q = item.question;
  const parts = [shownPrompt(item).trim()];
  if (q.kind === "choice") parts.push(q.options.map((o) => `- ${o}`).join("\n"));
  parts.push("**Worked solution**");
  if (isCode(item)) parts.push(fence(item.solution, languageOf(item.question.fileName)));
  else if (isWritten(item)) parts.push(item.solution.trim());
  else if (isFitch(item)) parts.push(fence(proofText(item.solution), ""));
  else parts.push(answer.trim(), item.explanation.trim());
  return parts.filter(Boolean).join("\n\n");
}
