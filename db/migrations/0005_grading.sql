ALTER TABLE "item_attempts" ADD COLUMN "feedback" jsonb;--> statement-breakpoint
ALTER TABLE "tutor_messages" ADD COLUMN "kind" text DEFAULT 'message' NOT NULL;