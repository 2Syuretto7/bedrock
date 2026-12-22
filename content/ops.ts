import { shell } from "@/content/make";
import { lines } from "@/content/networking";
import type { BankTemplate } from "@/engine/learn/items";
import { written } from "@/engine/learn/items";

/**
 * Short ways to write the questions of Git, CI and containers, beside those
 * of `content/networking.ts`, which it uses too: a terminal session, run in
 * real bash with real Git, or in real Docker where it uses `docker`; and a
 * file to read, a Dockerfile, a workflow, a Compose file or CODEOWNERS,
 * whose `run` says how its answer is checked (tests/unit/support/docker.ts
 * and ops.py). Imported only by questions and generators, which are server
 * only.
 */
export { amount, lines, others, reads, term, typedNumber, typedOutput, typedWord, writes } from "@/content/networking";
export { listed } from "@/content/statistics";

type At = { id: string; concept: string; slot: string; seconds?: number; difficulty?: number };
type Why = { explanation: string; hints: string[]; prompt?: string };

/** A quick question on what a session prints, served as a choice between that and its three mistakes. */
export const session = (
  at: At,
  script: string[],
  prints: string,
  wrong: string[],
  { prompt, ...why }: Why,
): BankTemplate =>
  written({ mode: "fluency", difficulty: 0, seconds: 50, ...at, ...shell(lines(script), prints, why, prompt), wrong });

/** A short answer, reasoning, typed: exactly what a session prints. */
export const typedSession = (at: At, script: string[], prints: string, { prompt, ...why }: Why): BankTemplate =>
  written({ mode: "reasoning", difficulty: 0.5, seconds: 80, ...at, ...shell(lines(script), prints, why, prompt) });

/** Up to three distinct wrong answers in words, none of them the right one. */
export const wrongOnes = (right: string, wrong: string[]) =>
  [...new Set(wrong)].filter((w) => w !== right && w !== "").slice(0, 3);

/** A commit that holds no change, for sessions where only the history matters. */
export const empty = (message: string) => `git commit -q --allow-empty -m "${message}"`;

/** A commit that writes one file, as three lines. */
export const saving = (file: string, text: string, message: string) => [
  `echo ${text} > ${file}`,
  `git add ${file}`,
  `git commit -q -m "${message}"`,
];

/** A file in a session, written with a here-document, as a learner would type it. */
export const heredoc = (name: string, text: string) => `cat > ${name} <<'EOF'\n${text.replace(/\n$/, "")}\nEOF`;

/** Messages a session gives its commits: what a small change to a training project would say. */
export const MESSAGES = [
  "Load data",
  "Add model",
  "Train",
  "Add eval",
  "Log loss",
  "Save weights",
  "Add tests",
  "Tidy config",
  "Fix seed",
  "Add plots",
];
