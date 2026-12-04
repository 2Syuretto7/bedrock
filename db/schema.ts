/**
 * The database schema. Content lives in the repository; the database holds
 * only the account and what the learner did.
 *
 * Changes go through `npm run db:generate`, which writes a plain SQL
 * migration to db/migrations. Every build applies pending migrations
 * (scripts/migrate.mjs). Removals happen in a later release than the code
 * that stops using a column, so a rollback never breaks.
 */
import { sql } from "drizzle-orm";
import {
  bigint,
  bigserial,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  real,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export type UserSettings = {
  /** The learner's time zone, so that a day starts at their midnight. */
  timeZone?: string;
};

/**
 * The single account. Its id is always 1, enforced by a check, so a second
 * account cannot exist and claiming closes for good once this row does.
 */
export const users = pgTable(
  "users",
  {
    id: smallint("id").primaryKey().default(1),
    /** Argon2id, peppered. Never the passphrase itself. */
    passphraseHash: text("passphrase_hash").notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    passphraseChangedAt: timestamptz("passphrase_changed_at").notNull().defaultNow(),
    settings: jsonb("settings").$type<UserSettings>().notNull().default({}),
  },
  (table) => [check("users_single_account", sql`${table.id} = 1`)],
);

/** Signed-in devices. Only a hash of each session token is stored. */
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tokenHash: text("token_hash").notNull().unique(),
    userId: smallint("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    deviceLabel: text("device_label").notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    lastSeenAt: timestamptz("last_seen_at").notNull().defaultNow(),
    expiresAt: timestamptz("expires_at").notNull(),
  },
  (table) => [index("sessions_expires_at_idx").on(table.expiresAt)],
);

/** Sign-in throttling per network. The network is a keyed hash, never an address. */
export const authAttempts = pgTable("auth_attempts", {
  networkHash: text("network_hash").primaryKey(),
  failures: integer("failures").notNull(),
  windowStart: timestamptz("window_start").notNull(),
  lastFailureAt: timestamptz("last_failure_at").notNull(),
  lockedUntil: timestamptz("locked_until"),
});

/**
 * Every answer the learner checks and every test run of a code question:
 * the evidence that progress, mastery and the Learn button are computed
 * from. Ids are the stable content ids from content/, so a lesson can be
 * improved without losing its history.
 */
export const attempts = pgTable(
  "attempts",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    userId: smallint("user_id")
      .notNull()
      .default(1)
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    questionId: text("question_id").notNull(),
    correct: boolean("correct").notNull(),
    /** The answer as submitted, or a code run's code and test counts. */
    answer: jsonb("answer").notNull(),
    hintsUsed: smallint("hints_used").notNull().default(0),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (table) => [index("attempts_lesson_question_idx").on(table.lessonId, table.questionId)],
);

/**
 * The tutor's conversations, as in Axiom: one about the lesson itself and
 * one about each question, kept apart by question id. Every tutor reply
 * records the hint level it reached and what the answer-leak guard made of
 * it.
 */
export const tutorMessages = pgTable(
  "tutor_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: smallint("user_id")
      .notNull()
      .default(1)
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    /** The question the conversation is about; null for the lesson itself. */
    questionId: text("question_id"),
    role: text("role", { enum: ["learner", "tutor"] }).notNull(),
    /** A message, or a worked example of a question like the learner's, as in Axiom. */
    kind: text("kind", { enum: ["message", "worked_example"] })
      .notNull()
      .default("message"),
    intent: text("intent", { enum: ["current_question", "lesson_theory", "future_concept", "other"] }),
    hintLevel: smallint("hint_level"),
    /** Result of the answer-leak guard on a hint. */
    leakCheck: text("leak_check", { enum: ["passed", "rewritten", "blocked"] }),
    content: text("content").notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("tutor_messages_place_idx").on(table.lessonId, table.questionId, table.createdAt),
    index("tutor_messages_time_idx").on(table.createdAt),
  ],
);

/** Every Anthropic API call, so Settings can show what the tutor has spent. The tutor has no cap. */
export const aiUsage = pgTable(
  "ai_usage",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    purpose: text("purpose", {
      enum: ["grading", "capstone_grading", "tutor", "intent", "leak_check", "variants"],
    }).notNull(),
    model: text("model").notNull(),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    cacheReadTokens: integer("cache_read_tokens").notNull().default(0),
    cacheWriteTokens: integer("cache_write_tokens").notNull().default(0),
    costUsd: numeric("cost_usd", { precision: 12, scale: 6 }).notNull(),
    requestId: text("request_id"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (table) => [index("ai_usage_time_idx").on(table.createdAt)],
);

/**
 * Spaced-repetition review: the three questions at the top of each lesson.
 * Each row is one generated question, kept by the template and seed that
 * made it, so the server can make it again to mark it and the browser never
 * holds its answer. A lesson's review is a numbered round of three slots; a
 * new round starts once the last one is answered and has had time to settle.
 * The fingerprint stops the same question from being asked twice.
 */
export const reviewItems = pgTable(
  "review_items",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    userId: smallint("user_id")
      .notNull()
      .default(1)
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    round: integer("round").notNull(),
    slot: smallint("slot").notNull(),
    concept: text("concept").notNull(),
    templateId: text("template_id").notNull(),
    templateVersion: text("template_version").notNull(),
    seed: integer("seed").notNull(),
    fingerprint: text("fingerprint").notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    /** The first answer: whether it was right, and when, for the memory model. */
    firstCorrect: boolean("first_correct"),
    answeredAt: timestamptz("answered_at"),
    tries: smallint("tries").notNull().default(0),
    hintsUsed: smallint("hints_used").notNull().default(0),
    /** The answer that was marked right, shown again on reload. */
    answer: jsonb("answer"),
    solvedAt: timestamptz("solved_at"),
  },
  (table) => [
    uniqueIndex("review_items_lesson_round_slot_idx").on(table.lessonId, table.round, table.slot),
    index("review_items_concept_idx").on(table.concept),
  ],
);

/**
 * Where the learner stands on each idea, as in Axiom: ability in quick
 * (fluency) and slow (reasoning) questions, the hint levels of the latest
 * answers, and once the idea is mastered, its memory on the FSRS curve.
 */
export const conceptState = pgTable("concept_state", {
  conceptId: text("concept_id").primaryKey(),
  fluencyTheta: real("fluency_theta").notNull().default(0),
  reasoningTheta: real("reasoning_theta").notNull().default(0),
  fluencyAttempts: integer("fluency_attempts").notNull().default(0),
  reasoningAttempts: integer("reasoning_attempts").notNull().default(0),
  recentHints: smallint("recent_hints")
    .array()
    .notNull()
    .default(sql`'{}'::smallint[]`),
  stability: real("stability"),
  difficulty: real("difficulty"),
  lastReviewedAt: timestamptz("last_reviewed_at"),
  dueAt: timestamptz("due_at"),
  masteredAt: timestamptz("mastered_at"),
  updatedAt: timestamptz("updated_at").notNull().defaultNow(),
});

/** Each lesson the learner has begun: started, then completed when its first practice set is done. */
export const lessonProgress = pgTable("lesson_progress", {
  lessonId: text("lesson_id").primaryKey(),
  status: text("status", { enum: ["started", "completed"] }).notNull(),
  startedAt: timestamptz("started_at").notNull().defaultNow(),
  completedAt: timestamptz("completed_at"),
});

/**
 * A practice set, as in Axiom: questions drawn from the bank for a lesson's
 * ideas, opened by five spaced review questions on earlier ones. One set is
 * open at a time; it closes when every question is done.
 */
export const practiceSets = pgTable(
  "practice_sets",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    /** A lesson's own first set, or more practice on its page later. */
    context: text("context", { enum: ["lesson", "review"] }).notNull(),
    purpose: text("purpose", { enum: ["lesson", "mastery", "deepen"] }).notNull(),
    lessonId: text("lesson_id").notNull(),
    conceptIds: text("concept_ids").array().notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    completedAt: timestamptz("completed_at"),
  },
  (table) => [
    index("practice_sets_lesson_idx").on(table.lessonId, table.createdAt),
    index("practice_sets_open_idx").on(table.completedAt),
  ],
);

/**
 * One question served in a set. The question itself, answer included, is
 * kept here as served, so changing a template never changes a question
 * already asked; its answer never leaves the server unsolved.
 */
export const itemInstances = pgTable(
  "item_instances",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    setId: bigint("set_id", { mode: "number" })
      .notNull()
      .references(() => practiceSets.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
    templateId: text("template_id").notNull(),
    templateVersion: text("template_version").notNull(),
    /** The seed a generated question was made from; null for a written one. */
    seed: integer("seed"),
    /** The AI-written variant served in place of a written question, if one was (variants below). */
    variantId: uuid("variant_id"),
    concept: text("concept").notNull(),
    mode: text("mode", { enum: ["fluency", "reasoning"] }).notNull(),
    difficulty: real("difficulty").notNull(),
    seconds: smallint("seconds"),
    /** The slot it follows in the lesson; null for a spaced review question. */
    slot: text("slot"),
    kind: text("kind").notNull(),
    fingerprint: text("fingerprint").notNull(),
    item: jsonb("item").notNull(),
    hintsShown: smallint("hints_shown").notNull().default(0),
    /** The highest hint level the tutor has given on it: hints cost credit either way. */
    tutorHintLevel: smallint("tutor_hint_level").notNull().default(0),
    solvedAt: timestamptz("solved_at"),
    revealedAt: timestamptz("revealed_at"),
    /** Reported as a problem and set aside. */
    voidedAt: timestamptz("voided_at"),
    /**
     * In a lesson's own set, the question whose solution was shown, whose
     * place this fresh question takes: the lesson completes once it is right.
     */
    replaces: bigint("replaces", { mode: "number" }),
    /**
     * A quick question's clock: when the learner pressed Start and it was
     * uncovered. Its first answer is timed from here, on the server.
     */
    startedAt: timestamptz("started_at"),
    /**
     * A recall question only: whether the idea's spaced review was due when
     * it was first answered (past Practice, its memory down to 90 per cent).
     * Past Recall, only a miss while due takes Recall away
     * (engine/learn/ladder.ts). Null before it is answered, and on answers
     * given before this was kept, which count as not due.
     */
    reviewDue: boolean("review_due"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("item_instances_set_idx").on(table.setId, table.position),
    index("item_instances_template_idx").on(table.templateId),
  ],
);

/** Every answer to a served question, and every test run of a code question. Only the first answer moves ability. */
export const itemAttempts = pgTable(
  "item_attempts",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    instanceId: bigint("instance_id", { mode: "number" })
      .notNull()
      .references(() => itemInstances.id, { onDelete: "cascade" }),
    answer: jsonb("answer").notNull(),
    /** The credited score, from 0 to 1, after hints and time. */
    score: real("score").notNull(),
    correct: boolean("correct").notNull(),
    hintLevel: smallint("hint_level").notNull().default(0),
    durationMs: integer("duration_ms"),
    /** A proof's grading, criterion by criterion, and any appeal (lib/assess/grade.ts StoredGrading). */
    feedback: jsonb("feedback"),
    submittedAt: timestamptz("submitted_at").notNull().defaultNow(),
  },
  (table) => [index("item_attempts_instance_idx").on(table.instanceId, table.submittedAt)],
);

/** "Report a problem": a question set aside, kept so its template can be fixed. */
export const problemReports = pgTable("problem_reports", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  instanceId: bigint("instance_id", { mode: "number" })
    .notNull()
    .references(() => itemInstances.id, { onDelete: "cascade" }),
  templateId: text("template_id").notNull(),
  templateVersion: text("template_version").notNull(),
  seed: integer("seed"),
  variantId: uuid("variant_id"),
  note: text("note"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

/** Every press of Learn: what it chose and why, as in Axiom. */
export const learnDecisions = pgTable(
  "learn_decisions",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    action: text("action").notNull(),
    lessonId: text("lesson_id"),
    previousLessonId: text("previous_lesson_id"),
    reason: text("reason").notNull(),
    scores: jsonb("scores"),
    decidedAt: timestamptz("decided_at").notNull().defaultNow(),
  },
  (table) => [index("learn_decisions_time_idx").on(table.decidedAt)],
);

/**
 * Capstone drafts and submissions, as in Axiom: each row is one draft,
 * numbered from 1, holding the answers by part. A round is up to three
 * submissions, the first and two revisions; after a round's last one falls
 * short, the capstone rests for a few days before a fresh round
 * (lib/capstone/store.ts).
 */
export const capstoneSubmissions = pgTable(
  "capstone_submissions",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    capstoneId: text("capstone_id").notNull(),
    draft: integer("draft").notNull(),
    status: text("status", { enum: ["draft", "submitted", "graded"] })
      .notNull()
      .default("draft"),
    /** The answers by part id. */
    answers: jsonb("answers")
      .notNull()
      .default(sql`'{}'::jsonb`),
    /** Grades by part as they arrive, then the verdict (lib/capstone/store.ts StoredFeedback). */
    feedback: jsonb("feedback")
      .notNull()
      .default(sql`'{}'::jsonb`),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull().defaultNow(),
    submittedAt: timestamptz("submitted_at"),
    gradedAt: timestamptz("graded_at"),
  },
  (table) => [uniqueIndex("capstone_submissions_draft_idx").on(table.capstoneId, table.draft)],
);

/**
 * Fresh versions of written questions, as in Axiom: each night Claude writes
 * variants of the written questions the coming reviews will need, through
 * the Message Batches API, and a second, independent pass checks each one
 * (lib/variants/nightly.ts). Only a checked variant is served, once, in
 * place of a written question the learner has already met.
 */
export const variants = pgTable(
  "variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    templateId: text("template_id").notNull(),
    /** The template's version when it was written: a variant of an older version is not served. */
    templateVersion: text("template_version").notNull(),
    concept: text("concept").notNull(),
    /** The question as served, answer key included (engine/learn/items.ts BankItem). */
    item: jsonb("item").notNull(),
    fingerprint: text("fingerprint").notNull(),
    status: text("status", { enum: ["unverified", "ready", "rejected", "served", "retired"] })
      .notNull()
      .default("unverified"),
    /** Why the independent check accepted or rejected it, or why it was retired. */
    reason: text("reason"),
    model: text("model").notNull(),
    batchId: text("batch_id").notNull(),
    verifyBatchId: text("verify_batch_id"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    verifiedAt: timestamptz("verified_at"),
    servedAt: timestamptz("served_at"),
  },
  (table) => [
    index("variants_template_idx").on(table.templateId, table.status),
    uniqueIndex("variants_fingerprint_idx").on(table.fingerprint),
  ],
);

/** The night's Message Batches, so the next night collects what they made. */
export const variantBatches = pgTable("variant_batches", {
  id: text("id").primaryKey(),
  phase: text("phase", { enum: ["generate", "verify"] }).notNull(),
  status: text("status", { enum: ["in_progress", "collected"] })
    .notNull()
    .default("in_progress"),
  requests: integer("requests").notNull(),
  templateIds: text("template_ids").array().notNull(),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
  collectedAt: timestamptz("collected_at"),
});
