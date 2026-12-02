CREATE TABLE "capstone_submissions" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"capstone_id" text NOT NULL,
	"draft" integer NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"feedback" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"submitted_at" timestamp with time zone,
	"graded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE UNIQUE INDEX "capstone_submissions_draft_idx" ON "capstone_submissions" USING btree ("capstone_id","draft");