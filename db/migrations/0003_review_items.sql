CREATE TABLE "review_items" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"user_id" smallint DEFAULT 1 NOT NULL,
	"lesson_id" text NOT NULL,
	"round" integer NOT NULL,
	"slot" smallint NOT NULL,
	"concept" text NOT NULL,
	"template_id" text NOT NULL,
	"template_version" text NOT NULL,
	"seed" integer NOT NULL,
	"fingerprint" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"first_correct" boolean,
	"answered_at" timestamp with time zone,
	"tries" smallint DEFAULT 0 NOT NULL,
	"hints_used" smallint DEFAULT 0 NOT NULL,
	"answer" jsonb,
	"solved_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "review_items" ADD CONSTRAINT "review_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "review_items_lesson_round_slot_idx" ON "review_items" USING btree ("lesson_id","round","slot");--> statement-breakpoint
CREATE INDEX "review_items_concept_idx" ON "review_items" USING btree ("concept");