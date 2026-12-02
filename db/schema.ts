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
  pgTable,
  smallint,
  text,
  timestamp,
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
