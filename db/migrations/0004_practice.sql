CREATE TABLE "concept_state" (
	"concept_id" text PRIMARY KEY NOT NULL,
	"fluency_theta" real DEFAULT 0 NOT NULL,
	"reasoning_theta" real DEFAULT 0 NOT NULL,
	"fluency_attempts" integer DEFAULT 0 NOT NULL,
	"reasoning_attempts" integer DEFAULT 0 NOT NULL,
	"recent_hints" smallint[] DEFAULT '{}'::smallint[] NOT NULL,
	"stability" real,
	"difficulty" real,
	"last_reviewed_at" timestamp with time zone,
	"due_at" timestamp with time zone,
	"mastered_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "item_attempts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"instance_id" bigint NOT NULL,
	"answer" jsonb NOT NULL,
	"score" real NOT NULL,
	"correct" boolean NOT NULL,
	"hint_level" smallint DEFAULT 0 NOT NULL,
	"duration_ms" integer,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "item_instances" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"set_id" bigint NOT NULL,
	"position" smallint NOT NULL,
	"template_id" text NOT NULL,
	"template_version" text NOT NULL,
	"seed" integer,
	"concept" text NOT NULL,
	"mode" text NOT NULL,
	"difficulty" real NOT NULL,
	"seconds" smallint,
	"slot" text,
	"kind" text NOT NULL,
	"fingerprint" text NOT NULL,
	"item" jsonb NOT NULL,
	"hints_shown" smallint DEFAULT 0 NOT NULL,
	"tutor_hint_level" smallint DEFAULT 0 NOT NULL,
	"solved_at" timestamp with time zone,
	"revealed_at" timestamp with time zone,
	"voided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learn_decisions" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"action" text NOT NULL,
	"lesson_id" text,
	"previous_lesson_id" text,
	"reason" text NOT NULL,
	"scores" jsonb,
	"decided_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lesson_progress" (
	"lesson_id" text PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "practice_sets" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"context" text NOT NULL,
	"purpose" text NOT NULL,
	"lesson_id" text NOT NULL,
	"concept_ids" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "problem_reports" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"instance_id" bigint NOT NULL,
	"template_id" text NOT NULL,
	"template_version" text NOT NULL,
	"seed" integer,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "item_attempts" ADD CONSTRAINT "item_attempts_instance_id_item_instances_id_fk" FOREIGN KEY ("instance_id") REFERENCES "public"."item_instances"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_instances" ADD CONSTRAINT "item_instances_set_id_practice_sets_id_fk" FOREIGN KEY ("set_id") REFERENCES "public"."practice_sets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "problem_reports" ADD CONSTRAINT "problem_reports_instance_id_item_instances_id_fk" FOREIGN KEY ("instance_id") REFERENCES "public"."item_instances"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "item_attempts_instance_idx" ON "item_attempts" USING btree ("instance_id","submitted_at");--> statement-breakpoint
CREATE INDEX "item_instances_set_idx" ON "item_instances" USING btree ("set_id","position");--> statement-breakpoint
CREATE INDEX "item_instances_template_idx" ON "item_instances" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "learn_decisions_time_idx" ON "learn_decisions" USING btree ("decided_at");--> statement-breakpoint
CREATE INDEX "practice_sets_lesson_idx" ON "practice_sets" USING btree ("lesson_id","created_at");--> statement-breakpoint
CREATE INDEX "practice_sets_open_idx" ON "practice_sets" USING btree ("completed_at");--> statement-breakpoint
-- Carry earlier work over: a lesson with a right answer is started, and one with every question solved is completed.
INSERT INTO "lesson_progress" ("lesson_id", "status", "started_at", "completed_at")
SELECT a.lesson_id,
       CASE WHEN count(DISTINCT a.question_id) >= t.total THEN 'completed' ELSE 'started' END,
       min(a.created_at),
       CASE WHEN count(DISTINCT a.question_id) >= t.total THEN max(a.created_at) END
FROM "attempts" a
JOIN (VALUES ('mean-of-a-list', 8),('num-decimals', 11),('num-division', 8),('num-estimation', 8),('num-fraction-arithmetic', 10),('num-fractions', 10),('num-integers', 8),('num-laws', 8),('num-percentages', 12),('num-place-value', 10),('num-primes', 9),('num-ratios', 10),('py-arithmetic', 9),('py-booleans', 12),('py-errors', 11),('py-first-program', 9),('py-floats', 11),('py-indexing', 11),('py-methods', 11),('py-programs', 11),('py-text', 10),('py-types', 12),('py-variables', 9)) AS t(lesson_id, total) ON t.lesson_id = a.lesson_id
WHERE a.correct
GROUP BY a.lesson_id, t.total
ON CONFLICT DO NOTHING;
