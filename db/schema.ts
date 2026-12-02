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
  bigserial,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });

export type UserSettings = Record<string, never>;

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
    purpose: text("purpose", { enum: ["tutor", "intent", "leak_check"] }).notNull(),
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
