CREATE TABLE "variant_batches" (
	"id" text PRIMARY KEY NOT NULL,
	"phase" text NOT NULL,
	"status" text DEFAULT 'in_progress' NOT NULL,
	"requests" integer NOT NULL,
	"template_ids" text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"collected_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" text NOT NULL,
	"template_version" text NOT NULL,
	"concept" text NOT NULL,
	"item" jsonb NOT NULL,
	"fingerprint" text NOT NULL,
	"status" text DEFAULT 'unverified' NOT NULL,
	"reason" text,
	"model" text NOT NULL,
	"batch_id" text NOT NULL,
	"verify_batch_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"verified_at" timestamp with time zone,
	"served_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "item_instances" ADD COLUMN "variant_id" uuid;--> statement-breakpoint
ALTER TABLE "problem_reports" ADD COLUMN "variant_id" uuid;--> statement-breakpoint
CREATE INDEX "variants_template_idx" ON "variants" USING btree ("template_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "variants_fingerprint_idx" ON "variants" USING btree ("fingerprint");