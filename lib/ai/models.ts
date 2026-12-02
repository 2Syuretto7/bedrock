/**
 * Which model does which job, at what effort, as in Axiom: the tutor writes
 * on Claude Sonnet 5.5 at low effort, and Claude Haiku 5.5 reads what each
 * message is about and checks every hint for the answer before it is shown.
 * One place to change.
 */
export const MODELS = {
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
} as const;

/** The jobs Bedrock gives the AI. Matches ai_usage.purpose in the database. */
export const PURPOSES = ["tutor", "intent", "leak_check"] as const;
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
  tutor: { model: MODELS.sonnet, effort: "low", maxTokens: 4_000, fallback: true },
  intent: { model: MODELS.haiku, effort: "low", maxTokens: 1_000, fallback: false },
  leak_check: { model: MODELS.haiku, effort: "low", maxTokens: 1_000, fallback: false },
};

export const PURPOSE_LABELS: Record<Purpose, string> = {
  tutor: "Tutor",
  intent: "Understanding questions",
  leak_check: "Answer-leak checks",
};
