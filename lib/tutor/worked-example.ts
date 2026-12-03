/**
 * Choosing the worked example for a stuck learner, as in Axiom: a sibling of
 * their question, never the question itself. Pure, so it is tested without
 * a database.
 */
import type { BankItem, Mode } from "@/engine/learn/items";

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
  const parts = [item.prompt.trim()];
  if (q.kind === "code") parts.push(`The tests it must pass:\n\n${fence(q.tests)}`);
  else if ("code" in q && q.code) parts.push(fence(q.code));
  if (q.kind === "choice") parts.push(q.options.map((o) => `- ${o}`).join("\n"));
  parts.push("**Worked solution**");
  if (q.kind === "code" && "solution" in item) parts.push(fence(item.solution));
  else if (q.kind === "written" && "solution" in item) parts.push(item.solution.trim());
  else if ("explanation" in item) parts.push(answer.trim(), item.explanation.trim());
  return parts.filter(Boolean).join("\n\n");
}
