/**
 * Which model does which job, at what effort, as in Axiom: Claude Opus 5.5
 * grades written proofs at high effort and capstones at the highest, the tutor writes on Claude Sonnet
 * 5.5 at low effort, and Claude Haiku 5.5 reads what each message is about
 * and checks every hint for the answer before it is shown. Each night,
 * Sonnet writes fresh versions of written questions for the coming reviews.
 * One place to change.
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
  tutor: { model: MODELS.sonnet, effort: "low", maxTokens: 4_000, fallback: true },
  intent: { model: MODELS.haiku, effort: "low", maxTokens: 1_000, fallback: false },
  leak_check: { model: MODELS.haiku, effort: "low", maxTokens: 1_000, fallback: false },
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
