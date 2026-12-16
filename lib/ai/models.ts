/**
 * Which model does which job, at what effort: Claude Opus 5.5 grades written
 * proofs at high effort and capstones at the highest, as in Axiom. The tutor
 * is Opus too, at medium effort (high on a proof or a program), since Arnav
 * wants it sharp enough to work each problem through before it hints;
 * Claude Sonnet 5.5 checks every hint for the answer before it is shown, and
 * Claude Haiku 5.5 reads what each message is about. Each night, Sonnet
 * writes fresh versions of written questions for the coming reviews. One
 * place to change.
 */
export const MODELS = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
} as const;

/** The jobs Bedrock gives the AI. Matches ai_usage.purpose in the database. */
export const PURPOSES = ["grading", "capstone_grading", "tutor", "intent", "leak_check", "variants"] as const;
export type Purpose = (typeof PURPOSES)[number];

export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

export type Route = {
  model: string;
  effort: Effort;
  /** Room for the answer, thinking included. */
  maxTokens: number;
  /** Server-side fallback on a policy decline. Haiku has none. */
  fallback: boolean;
};

export const ROUTES: Record<Purpose, Route> = {
  grading: { model: MODELS.opus, effort: "high", maxTokens: 32_000, fallback: true },
  /** A capstone is graded by the strongest model at the highest effort, as in Axiom. */
  capstone_grading: { model: MODELS.opus, effort: "max", maxTokens: 64_000, fallback: true },
  /** The tutor works each question through in its thinking first, so it has room for that. */
  tutor: { model: MODELS.opus, effort: "medium", maxTokens: 32_000, fallback: true },
  intent: { model: MODELS.haiku, effort: "low", maxTokens: 1_000, fallback: false },
  /** A hint that helps a lot is still a hint: Sonnet tells the two apart better than Haiku. */
  leak_check: { model: MODELS.sonnet, effort: "low", maxTokens: 4_000, fallback: true },
  /** The nightly variants, written and checked through the Message Batches API at half price, as in Axiom. */
  variants: { model: MODELS.sonnet, effort: "medium", maxTokens: 16_000, fallback: false },
};

export const PURPOSE_LABELS: Record<Purpose, string> = {
  grading: "Grading",
  capstone_grading: "Capstone grading",
  tutor: "Tutor",
  intent: "Understanding questions",
  leak_check: "Answer-leak checks",
  variants: "Nightly review questions",
};
